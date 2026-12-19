create table private.api_rate_limits (
  bucket text not null check (char_length(bucket) between 1 and 64),
  subject_hash text not null check (subject_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0),
  expires_at timestamptz not null,
  primary key (bucket, subject_hash)
);
create index api_rate_limits_expiry_idx on private.api_rate_limits (expires_at);
revoke all on table private.api_rate_limits from public, anon, authenticated;

create or replace function public.consume_api_rate_limit(
  p_bucket text,
  p_subject_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns table (allowed boolean, retry_after_seconds integer)
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_started timestamptz;
  v_count integer;
begin
  if p_bucket is null or char_length(p_bucket) not between 1 and 64
     or p_subject_hash is null or p_subject_hash !~ '^[a-f0-9]{64}$'
     or p_limit is null or p_limit < 1 or p_limit > 120
     or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'invalid rate-limit parameters' using errcode = '22023';
  end if;

  insert into private.api_rate_limits as current_limit
    (bucket, subject_hash, window_started_at, request_count, expires_at)
  values
    (p_bucket, p_subject_hash, v_now, 1,
     v_now + make_interval(secs => p_window_seconds) + interval '1 day')
  on conflict (bucket, subject_hash) do update
    set window_started_at = case
          when current_limit.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          then v_now else current_limit.window_started_at end,
        request_count = case
          when current_limit.window_started_at + make_interval(secs => p_window_seconds) <= v_now
          then 1 else least(current_limit.request_count + 1, p_limit + 1) end,
        expires_at = v_now + make_interval(secs => p_window_seconds) + interval '1 day'
  returning private.api_rate_limits.window_started_at,
            private.api_rate_limits.request_count
  into v_started, v_count;

  delete from private.api_rate_limits
  where expires_at < v_now - interval '1 day';

  return query select
    (v_count <= p_limit),
    greatest(1, ceil(extract(epoch from (v_started + make_interval(secs => p_window_seconds) - v_now)))::integer);
end;
$$;

revoke all on function public.consume_api_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, text, integer, integer) to service_role;
