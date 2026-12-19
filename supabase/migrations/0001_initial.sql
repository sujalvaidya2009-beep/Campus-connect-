-- MITAOE CampusConnect — Initial Production Schema & RLS Migration
-- Apply in Supabase SQL Editor or via Supabase CLI (`supabase db push`).
-- Do NOT use or expose the service-role key in the frontend bundle.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  tagline text,
  description text,
  logo_url text,
  cover_url text,
  socials jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (
    category in (
      'Technical',
      'Cultural',
      'Sports',
      'Workshops',
      'Hackathons',
      'Competitions',
      'Other'
    )
  ),
  summary text,
  description text,
  start_at timestamptz,
  end_at timestamptz,
  venue text,
  poster_url text,
  registration_url text,
  club_id uuid references public.clubs(id) on delete set null,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  constraint events_end_after_start check (end_at is null or start_at is null or end_at >= start_at)
);

create index if not exists idx_events_status_start_at on public.events (status, start_at);
create index if not exists idx_events_club_id on public.events (club_id);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'club_lead')),
  club_id uuid references public.clubs(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.event_interests (
  event_id uuid not null references public.events(id) on delete cascade,
  device_id text not null check (char_length(device_id) between 8 and 128),
  created_at timestamptz not null default now(),
  primary key (event_id, device_id)
);

-- ---------------------------------------------------------------------------
-- 2. Role helper functions (security definer avoids recursive RLS lookups)
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.current_club_lead_club_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select club_id
  from public.profiles
  where id = auth.uid()
    and role = 'club_lead'
  limit 1;
$$;

-- ---------------------------------------------------------------------------
-- 3. Row-Level Security (RLS)
-- ---------------------------------------------------------------------------

alter table public.clubs enable row level security;
alter table public.events enable row level security;
alter table public.profiles enable row level security;
alter table public.event_interests enable row level security;

-- Clubs: public read; admin manages all; club_lead can update their own club row
drop policy if exists "Public read clubs" on public.clubs;
create policy "Public read clubs"
  on public.clubs for select
  using (true);

drop policy if exists "Admin manage clubs" on public.clubs;
create policy "Admin manage clubs"
  on public.clubs for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Club lead update own club" on public.clubs;
create policy "Club lead update own club"
  on public.clubs for update
  using (id = public.current_club_lead_club_id())
  with check (id = public.current_club_lead_club_id());

-- Events: public reads published only; admin manages all; club_lead manages only their club's events
drop policy if exists "Public read published events" on public.events;
create policy "Public read published events"
  on public.events for select
  using (
    status = 'published'
    or public.is_admin()
    or (club_id is not null and club_id = public.current_club_lead_club_id())
  );

drop policy if exists "Admin manage events" on public.events;
create policy "Admin manage events"
  on public.events for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Club lead insert own club events" on public.events;
create policy "Club lead insert own club events"
  on public.events for insert
  with check (club_id is not null and club_id = public.current_club_lead_club_id());

drop policy if exists "Club lead update own club events" on public.events;
create policy "Club lead update own club events"
  on public.events for update
  using (club_id is not null and club_id = public.current_club_lead_club_id())
  with check (club_id is not null and club_id = public.current_club_lead_club_id());

drop policy if exists "Club lead delete own club events" on public.events;
create policy "Club lead delete own club events"
  on public.events for delete
  using (club_id is not null and club_id = public.current_club_lead_club_id());

-- Profiles: users can read their own profile; admins can manage all profiles
drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "Admin manage profiles" on public.profiles;
create policy "Admin manage profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- Event interests: direct reads restricted to admins (and club leads for their club's events);
-- public toggles happen exclusively through the toggle_interest RPC below.
drop policy if exists "Admin read event interests" on public.event_interests;
create policy "Admin read event interests"
  on public.event_interests for select
  using (
    public.is_admin()
    or exists (
      select 1
      from public.events e
      where e.id = event_interests.event_id
        and e.club_id is not null
        and e.club_id = public.current_club_lead_club_id()
    )
  );

-- ---------------------------------------------------------------------------
-- 4. RPC: toggle_interest(event_id, device_id) (security definer)
-- ---------------------------------------------------------------------------

create or replace function public.toggle_interest(p_event_id uuid, p_device_id text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_exists boolean;
begin
  if p_device_id is null or char_length(trim(p_device_id)) < 8 or char_length(p_device_id) > 128 then
    raise exception 'Invalid device identifier';
  end if;

  -- Only allow toggling interest on published events.
  if not exists (
    select 1
    from public.events
    where id = p_event_id
      and status = 'published'
  ) then
    raise exception 'Event not found or not published';
  end if;

  select exists (
    select 1
    from public.event_interests
    where event_id = p_event_id
      and device_id = p_device_id
  ) into v_exists;

  if v_exists then
    delete from public.event_interests
    where event_id = p_event_id
      and device_id = p_device_id;
    return false;
  else
    insert into public.event_interests (event_id, device_id)
    values (p_event_id, p_device_id)
    on conflict (event_id, device_id) do nothing;
    return true;
  end if;
end;
$$;

grant execute on function public.toggle_interest(uuid, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. RPC: get_interested_event_ids(device_id) (returns only this device's IDs)
-- ---------------------------------------------------------------------------

create or replace function public.get_interested_event_ids(p_device_id text)
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select event_id
  from public.event_interests
  where device_id = p_device_id
    and char_length(trim(p_device_id)) between 8 and 128;
$$;

grant execute on function public.get_interested_event_ids(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 6. Storage buckets: posters & club-assets (public read, authorised write)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('posters', 'posters', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('club-assets', 'club-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read campus images" on storage.objects;
create policy "Public read campus images"
  on storage.objects for select
  using (bucket_id in ('posters', 'club-assets'));

drop policy if exists "Authorised upload campus images" on storage.objects;
create policy "Authorised upload campus images"
  on storage.objects for insert
  with check (
    bucket_id in ('posters', 'club-assets')
    and (public.is_admin() or public.current_club_lead_club_id() is not null)
  );

drop policy if exists "Authorised update campus images" on storage.objects;
create policy "Authorised update campus images"
  on storage.objects for update
  using (
    bucket_id in ('posters', 'club-assets')
    and (public.is_admin() or public.current_club_lead_club_id() is not null)
  );

drop policy if exists "Authorised delete campus images" on storage.objects;
create policy "Authorised delete campus images"
  on storage.objects for delete
  using (
    bucket_id in ('posters', 'club-assets')
    and (public.is_admin() or public.current_club_lead_club_id() is not null)
  );

-- ---------------------------------------------------------------------------
-- 7. Optional initial seed data (matches Section 6 & 15 placeholders exactly)
-- ---------------------------------------------------------------------------

insert into public.clubs (slug, name, category)
values
  ('gdg', 'GDG', 'Technical'),
  ('e-cell', 'E-Cell', 'Entrepreneurship'),
  ('cipher', 'Cipher', 'Technical'),
  ('mac-club', 'MAC Club', 'Technical'),
  ('mitaoe-aerospace', 'MITAOE Aerospace', 'Technical'),
  ('robotics-club', 'Robotics Club', 'Technical'),
  ('developers-student-club', 'Developers Student Club', 'Technical')
on conflict (slug) do nothing;

insert into public.events (slug, title, category, featured, status)
values
  ('nakshatra', 'Nakshatra', 'Other', true, 'published')
on conflict (slug) do nothing;
