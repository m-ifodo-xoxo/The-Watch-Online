create table if not exists public.prayers (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  submitted_name text not null default 'Anonymous',
  submitted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists prayers_created_at_idx
on public.prayers (created_at desc);

alter table public.prayers enable row level security;

drop policy if exists "Members can view prayers" on public.prayers;
drop policy if exists "Members can submit prayers" on public.prayers;
drop policy if exists "Admins can manage prayers" on public.prayers;

create policy "Members can view prayers"
on public.prayers for select to authenticated
using (true);

create policy "Members can submit prayers"
on public.prayers for insert to authenticated
with check (submitted_by = auth.uid());

create policy "Admins can manage prayers"
on public.prayers for all to authenticated
using (public.is_admin())
with check (public.is_admin());
