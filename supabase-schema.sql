create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text not null,
  address text not null,
  is_student text not null check (is_student in ('yes', 'no')),
  marital_status text not null check (marital_status in ('single', 'married')),
  born_again text not null check (born_again in ('yes', 'no')),
  holy_spirit text not null check (holy_spirit in ('yes', 'no')),
  is_bdc_member text not null check (is_bdc_member in ('yes', 'no')),
  branch text default '',
  cell text default '',
  position text default '',
  wants_membership text not null default 'no' check (wants_membership in ('yes', 'no')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  role text not null default 'member' check (role in ('member', 'admin')),
  avatar_path text,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar_path text;

create table if not exists public.sermons (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  preacher text not null,
  description text default '',
  type text not null check (type in ('text', 'audio', 'video', 'pdf')),
  text_content text default '',
  file_path text,
  video_url text,
  thumbnail text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  is_published boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonies (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  content text not null,
  category text not null check (category in ('Healing', 'Salvation', 'Financial', 'Academic', 'Other')),
  submitted_name text not null default 'Anonymous',
  status text not null default 'pending' check (status in ('pending', 'approved')),
  submitted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.suggestions (
  id uuid primary key default uuid_generate_v4(),
  content text not null,
  submitted_name text not null default 'Anonymous',
  status text not null default 'unread' check (status in ('unread', 'read')),
  submitted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default uuid_generate_v4(),
  question text not null,
  answer text default '',
  asked_by uuid references public.profiles(id) on delete set null,
  answered_by_admin boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.prayers (
  id uuid primary key default uuid_generate_v4(),
  content text not null,
  submitted_name text not null default 'Anonymous',
  submitted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id, full_name, email, phone, address, is_student, marital_status,
    born_again, holy_spirit, is_bdc_member, branch, cell, position,
    wants_membership
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'fullName', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'address', ''),
    coalesce(new.raw_user_meta_data ->> 'isStudent', 'no'),
    coalesce(new.raw_user_meta_data ->> 'maritalStatus', 'single'),
    coalesce(new.raw_user_meta_data ->> 'bornAgain', 'no'),
    coalesce(new.raw_user_meta_data ->> 'holySpirit', 'no'),
    coalesce(new.raw_user_meta_data ->> 'isBDCMember', 'no'),
    coalesce(new.raw_user_meta_data ->> 'branch', ''),
    coalesce(new.raw_user_meta_data ->> 'cell', ''),
    coalesce(new.raw_user_meta_data ->> 'position', ''),
    coalesce(new.raw_user_meta_data ->> 'wantsMembership', 'no')
  );
  return new;
end;
$$;

create or replace function public.protect_profile_access_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    new.role := old.role;
    new.status := old.status;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_access_fields on public.profiles;
create trigger protect_profile_access_fields
before update on public.profiles
for each row execute procedure public.protect_profile_access_fields();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.sermons enable row level security;
alter table public.testimonies enable row level security;
alter table public.suggestions enable row level security;
alter table public.faqs enable row level security;
alter table public.prayers enable row level security;

create index if not exists sermons_created_at_idx on public.sermons (created_at desc);
create index if not exists sermons_published_featured_idx on public.sermons (is_published, is_featured);
create index if not exists testimonies_status_created_at_idx on public.testimonies (status, created_at desc);
create index if not exists suggestions_created_at_idx on public.suggestions (created_at desc);
create index if not exists faqs_published_created_at_idx on public.faqs (is_published, created_at desc);
create index if not exists prayers_created_at_idx on public.prayers (created_at desc);

drop policy if exists "Users can view their profile" on public.profiles;
drop policy if exists "Users can update their profile" on public.profiles;
drop policy if exists "Admins can manage profiles" on public.profiles;
drop policy if exists "Anyone can view published sermons" on public.sermons;
drop policy if exists "Admins can create sermons" on public.sermons;
drop policy if exists "Admins can update sermons" on public.sermons;
drop policy if exists "Admins can delete sermons" on public.sermons;
drop policy if exists "Members can view approved testimonies" on public.testimonies;
drop policy if exists "Members can submit testimonies" on public.testimonies;
drop policy if exists "Admins can moderate testimonies" on public.testimonies;
drop policy if exists "Admins can delete testimonies" on public.testimonies;
drop policy if exists "Admins can view suggestions" on public.suggestions;
drop policy if exists "Members can submit suggestions" on public.suggestions;
drop policy if exists "Admins can update suggestions" on public.suggestions;
drop policy if exists "Admins can delete suggestions" on public.suggestions;
drop policy if exists "Anyone can view published FAQs" on public.faqs;
drop policy if exists "Members can ask questions" on public.faqs;
drop policy if exists "Admins can answer FAQs" on public.faqs;
drop policy if exists "Admins can delete FAQs" on public.faqs;
drop policy if exists "Members can view prayers" on public.prayers;
drop policy if exists "Members can submit prayers" on public.prayers;
drop policy if exists "Admins can manage prayers" on public.prayers;

create policy "Users can view their profile" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "Users can update their profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "Admins can manage profiles" on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can view published sermons" on public.sermons for select using (is_published = true or public.is_admin());
create policy "Admins can create sermons" on public.sermons for insert to authenticated with check (public.is_admin());
create policy "Admins can update sermons" on public.sermons for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete sermons" on public.sermons for delete to authenticated using (public.is_admin());

create policy "Members can view approved testimonies" on public.testimonies for select to authenticated using (status = 'approved' or public.is_admin());
create policy "Members can submit testimonies" on public.testimonies for insert to authenticated with check (submitted_by = auth.uid());
create policy "Admins can moderate testimonies" on public.testimonies for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete testimonies" on public.testimonies for delete to authenticated using (public.is_admin());

create policy "Admins can view suggestions" on public.suggestions for select to authenticated using (public.is_admin());
create policy "Members can submit suggestions" on public.suggestions for insert to authenticated with check (submitted_by = auth.uid());
create policy "Admins can update suggestions" on public.suggestions for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete suggestions" on public.suggestions for delete to authenticated using (public.is_admin());

create policy "Anyone can view published FAQs" on public.faqs for select using (is_published = true or public.is_admin());
create policy "Members can ask questions" on public.faqs for insert to authenticated with check (asked_by = auth.uid());
create policy "Admins can answer FAQs" on public.faqs for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete FAQs" on public.faqs for delete to authenticated using (public.is_admin());

create policy "Members can view prayers" on public.prayers for select to authenticated using (true);
create policy "Members can submit prayers" on public.prayers for insert to authenticated with check (submitted_by = auth.uid());
create policy "Admins can manage prayers" on public.prayers for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public)
values
  ('profile-images', 'profile-images', false),
  ('sermon-audio', 'sermon-audio', false),
  ('sermon-video', 'sermon-video', false),
  ('sermon-pdfs', 'sermon-pdfs', false),
  ('sermon-covers', 'sermon-covers', true)
on conflict (id) do nothing;

drop policy if exists "Users can upload their profile image" on storage.objects;
drop policy if exists "Users can read their profile image" on storage.objects;
create policy "Users can upload their profile image" on storage.objects for insert to authenticated
with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users can read their profile image" on storage.objects for select to authenticated
using (bucket_id = 'profile-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "Admins can upload sermon media" on storage.objects;
drop policy if exists "Members can read sermon media" on storage.objects;
drop policy if exists "Admins can manage sermon media" on storage.objects;
drop policy if exists "Admins can delete sermon media" on storage.objects;

create policy "Admins can upload sermon media" on storage.objects for insert to authenticated
with check (bucket_id in ('sermon-audio', 'sermon-video', 'sermon-pdfs', 'sermon-covers') and public.is_admin());
create policy "Members can read sermon media" on storage.objects for select to authenticated
using (bucket_id in ('sermon-audio', 'sermon-video', 'sermon-pdfs', 'sermon-covers'));
create policy "Admins can manage sermon media" on storage.objects for update to authenticated
using (bucket_id in ('sermon-audio', 'sermon-video', 'sermon-pdfs', 'sermon-covers') and public.is_admin());
create policy "Admins can delete sermon media" on storage.objects for delete to authenticated
using (bucket_id in ('sermon-audio', 'sermon-video', 'sermon-pdfs', 'sermon-covers') and public.is_admin());
