-- Kjør i Supabase → SQL Editor
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  person text not null,
  section text not null check (section in ('alltid', 'onsker', 'sparer')),
  title text not null,
  url text,
  price numeric,
  description text,
  image_url text,
  bought boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists items_person_idx on public.items (person);

alter table public.items enable row level security;

-- Åpen les/skriv for anon (familiebruk, ingen innlogging)
create policy "anon select" on public.items for select to anon using (true);
create policy "anon insert" on public.items for insert to anon with check (true);
create policy "anon update" on public.items for update to anon using (true) with check (true);
create policy "anon delete" on public.items for delete to anon using (true);
