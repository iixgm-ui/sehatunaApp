-- Shared demo dataset for Sehatuna. DEMO DATA ONLY; never store real health data here.
create table if not exists public.sehatuna_demo_state (
  state_key text primary key check (state_key = 'shared-demo-v1'),
  payload jsonb not null default '{"family":[],"appointments":[],"medications":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.sehatuna_demo_state enable row level security;
revoke all on public.sehatuna_demo_state from anon, authenticated;
-- Access is only through the sanad-demo-data Edge Function using its server-side service role key.
insert into public.sehatuna_demo_state(state_key,payload)
values ('shared-demo-v1','{"family":[],"appointments":[],"medications":[]}'::jsonb)
on conflict (state_key) do nothing;
