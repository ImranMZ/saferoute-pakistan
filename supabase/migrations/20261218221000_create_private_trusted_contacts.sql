create table if not exists public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  phone text not null check (phone ~ '^[+0-9() .-]{7,24}$'),
  relationship text check (relationship is null or char_length(relationship) <= 40),
  consent_confirmed boolean not null default false check (consent_confirmed = true),
  created_at timestamptz not null default now(),
  constraint trusted_contacts_user_phone_unique unique (user_id, phone)
);

alter table public.trusted_contacts enable row level security;

create policy "Users can read their own trusted contacts"
on public.trusted_contacts for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can add their own trusted contacts"
on public.trusted_contacts for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own trusted contacts"
on public.trusted_contacts for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own trusted contacts"
on public.trusted_contacts for delete to authenticated
using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.trusted_contacts to authenticated;
revoke all on public.trusted_contacts from anon;
