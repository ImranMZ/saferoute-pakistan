create or replace function private.set_community_report_review_metadata()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  c jsonb;
begin
  if new.status is distinct from old.status then
    if not private.is_moderator() then
      raise insufficient_privilege using message = 'Moderator access is required';
    end if;
    c := new.review_checklist;
    if new.status in ('approved', 'rejected') then
      if jsonb_typeof(c) <> 'object'
        or coalesce(c->>'first_hand_basis', '') not in ('first_hand', 'direct_witness', 'third_party', 'unknown')
        or jsonb_typeof(c->'time_checked') <> 'boolean'
        or jsonb_typeof(c->'time_verified') <> 'boolean'
        or jsonb_typeof(c->'location_checked') <> 'boolean'
        or jsonb_typeof(c->'location_verified') <> 'boolean'
        or coalesce(c->>'corroboration', '') not in ('independent', 'single_source', 'conflicting', 'none')
        or jsonb_typeof(c->'privacy_reviewed') <> 'boolean'
        or jsonb_typeof(c->'evidence_reviewed') <> 'boolean'
        or char_length(trim(coalesce(c->>'rationale', ''))) < 20
        or char_length(coalesce(c->>'rationale', '')) > 2000
      then
        raise check_violation using message = 'Complete the verification checklist and provide a rationale of at least 20 characters before a final decision.';
      end if;
      if coalesce((c->>'time_checked')::boolean, false) is not true
        or coalesce((c->>'location_checked')::boolean, false) is not true
        or coalesce((c->>'privacy_reviewed')::boolean, false) is not true
        or coalesce((c->>'evidence_reviewed')::boolean, false) is not true
      then
        raise check_violation using message = 'Time, location, privacy, and evidence reviews must be completed before a final decision.';
      end if;
    end if;
    if new.status = 'approved' and (
      coalesce((c->>'time_verified')::boolean, false) is not true
      or coalesce((c->>'location_verified')::boolean, false) is not true
      or coalesce(c->>'corroboration', '') <> 'independent'
      or coalesce(c->>'first_hand_basis', '') = 'unknown'
    ) then
      raise check_violation using message = 'Approval requires verified time and location, a known source basis, and independent corroboration.';
    end if;
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
    if new.status = 'approved' and new.expires_at is null then
      new.expires_at := now() + interval '30 days';
    end if;
  elsif new.review_note is distinct from old.review_note
     or new.expires_at is distinct from old.expires_at
     or new.review_checklist is distinct from old.review_checklist then
    raise exception 'Review details can only change with a status transition';
  end if;
  return new;
end;
$$;
revoke all on function private.set_community_report_review_metadata() from public, anon, authenticated;