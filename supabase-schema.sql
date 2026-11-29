-- Sehatuna V6 database schema
-- Run this entire file in Supabase Dashboard > SQL Editor > New query.

create extension if not exists pgcrypto;

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_ref text not null,
  hospital text not null default '',
  clinic text not null default '',
  doctor text not null default '',
  appointment_date date,
  appointment_time time,
  owner_key text not null default 'me',
  owner_label text not null default '',
  status text not null default 'scheduled' check (status in ('scheduled','attended','past','cancelled')),
  attended_at timestamptz,
  after_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_ref)
);

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_ref text not null,
  name text not null,
  dose text not null default '',
  medication_type text not null default '',
  method text not null default '',
  instructions text not null default '',
  duration text not null default '',
  owner_key text not null default 'me',
  frequency text not null default '',
  frequency_label text not null default '',
  times jsonb not null default '[]'::jsonb,
  first_dose time,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, client_ref)
);

create table if not exists public.medication_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  medication_ref text not null,
  event_type text not null check (event_type in ('taken','postponed','skipped')),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  relation text not null,
  chronic_conditions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists appointments_user_date_idx on public.appointments(user_id, appointment_date);
create index if not exists medications_user_idx on public.medications(user_id, active);
create index if not exists medication_events_user_time_idx on public.medication_events(user_id, occurred_at desc);

-- Enable Row Level Security on every user-owned table.
alter table public.appointments enable row level security;
alter table public.medications enable row level security;
alter table public.medication_events enable row level security;
alter table public.family_members enable row level security;

drop policy if exists "Users manage their own appointments" on public.appointments;
create policy "Users manage their own appointments" on public.appointments
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage their own medications" on public.medications;
create policy "Users manage their own medications" on public.medications
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage their own medication events" on public.medication_events;
create policy "Users manage their own medication events" on public.medication_events
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage their own family members" on public.family_members;
create policy "Users manage their own family members" on public.family_members
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Keep updated_at current on edits.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists appointments_set_updated_at on public.appointments;
create trigger appointments_set_updated_at before update on public.appointments
for each row execute function public.set_updated_at();
drop trigger if exists medications_set_updated_at on public.medications;
create trigger medications_set_updated_at before update on public.medications
for each row execute function public.set_updated_at();

-- No anonymous access. The publishable key alone cannot read these rows.
revoke all on public.appointments from anon;
revoke all on public.medications from anon;
revoke all on public.medication_events from anon;
revoke all on public.family_members from anon;
grant select, insert, update, delete on public.appointments to authenticated;
grant select, insert, update, delete on public.medications to authenticated;
grant select, insert, update, delete on public.medication_events to authenticated;
grant select, insert, update, delete on public.family_members to authenticated;
