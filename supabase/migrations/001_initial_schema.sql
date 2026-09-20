-- ============================================
-- Rent a Pro — Full Database Schema
-- ============================================

-- ============================================
-- GAMES TABLE
-- ============================================
create table if not exists games (
  id text primary key,
  name text not null,
  short_name text not null,
  accent_color text not null default '#10B981',
  servers text[] not null default '{}',
  icon_url text,
  created_at timestamptz not null default now()
);

-- ============================================
-- PROFILES TABLE
-- ============================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  handle text unique not null,
  avatar_url text,
  country text not null default 'IN',
  headline text,
  role text not null default 'client' check (role in ('client', 'pro', 'both')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- PRO PROFILES TABLE
-- ============================================
create table if not exists pro_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  game_id text not null references games(id),
  in_game_name text not null,
  rank text not null,
  kd numeric(4,2) default 0,
  win_rate numeric(5,2) default 0,
  hourly_rate numeric(10,2) not null,
  currency text not null default 'INR',
  response_minutes integer default 30,
  contracts_completed integer default 0,
  rating numeric(3,2) default 0,
  reviews_count integer default 0,
  is_online boolean default false,
  payout_method text check (payout_method in ('bank', 'upi', 'paypal', 'crypto')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(profile_id, game_id)
);

-- ============================================
-- BOOKINGS TABLE
-- ============================================
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(id),
  pro_id uuid not null references pro_profiles(id),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'completed', 'cancelled')),
  hours integer not null default 1,
  rate_at_booking numeric(10,2) not null,
  total numeric(10,2) not null,
  currency text not null default 'INR',
  scheduled_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================
-- REVIEWS TABLE
-- ============================================
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  reviewer_id uuid not null references profiles(id),
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz not null default now(),
  unique(booking_id, reviewer_id)
);

-- ============================================
-- INDEXES
-- ============================================
create index if not exists idx_pro_profiles_game on pro_profiles(game_id);
create index if not exists idx_pro_profiles_rating on pro_profiles(rating desc);
create index if not exists idx_pro_profiles_profile on pro_profiles(profile_id);
create index if not exists idx_bookings_client on bookings(client_id);
create index if not exists idx_bookings_pro on bookings(pro_id);
create index if not exists idx_bookings_status on bookings(status);
create index if not exists idx_reviews_booking on reviews(booking_id);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute function update_updated_at();

create trigger pro_profiles_updated_at
  before update on pro_profiles
  for each row execute function update_updated_at();

create trigger bookings_updated_at
  before update on bookings
  for each row execute function update_updated_at();

-- ============================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, handle, country)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'handle', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'country', 'IN')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================
-- RLS POLICIES
-- ============================================

-- Profiles: public read, owner write
alter table profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on profiles for select
  using (true);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Pro profiles: public read, owner write
alter table pro_profiles enable row level security;

create policy "Pro profiles are viewable by everyone"
  on pro_profiles for select
  using (true);

create policy "Users can manage own pro profile"
  on pro_profiles for all
  using (
    exists (
      select 1 from profiles
      where profiles.id = pro_profiles.profile_id
      and profiles.id = auth.uid()
    )
  );

-- Games: public read only
alter table games enable row level security;

create policy "Games are viewable by everyone"
  on games for select
  using (true);

-- Bookings: participants read/write
alter table bookings enable row level security;

create policy "Users can view own bookings"
  on bookings for select
  using (
    auth.uid() = client_id
    or exists (
      select 1 from pro_profiles
      where pro_profiles.id = bookings.pro_id
      and pro_profiles.profile_id = auth.uid()
    )
  );

create policy "Clients can create bookings"
  on bookings for insert
  with check (auth.uid() = client_id);

create policy "Participants can update bookings"
  on bookings for update
  using (
    auth.uid() = client_id
    or exists (
      select 1 from pro_profiles
      where pro_profiles.id = bookings.pro_id
      and pro_profiles.profile_id = auth.uid()
    )
  );

-- Reviews: public read, booking participant write
alter table reviews enable row level security;

create policy "Reviews are viewable by everyone"
  on reviews for select
  using (true);

create policy "Booking participants can create reviews"
  on reviews for insert
  with check (
    auth.uid() = reviewer_id
    and exists (
      select 1 from bookings
      where bookings.id = reviews.booking_id
      and (
        bookings.client_id = auth.uid()
        or exists (
          select 1 from pro_profiles
          where pro_profiles.id = bookings.pro_id
          and pro_profiles.profile_id = auth.uid()
        )
      )
    )
  );

-- ============================================
-- SEED GAMES
-- ============================================
insert into games (id, name, short_name, accent_color, servers) values
  ('bgmi', 'Battlegrounds Mobile India', 'BGMI', '#F59E0B', ARRAY['Asia', 'India']),
  ('pubgm', 'PUBG Mobile', 'PUBGM', '#3B82F6', ARRAY['Asia', 'Europe', 'NA']),
  ('cs2', 'Counter-Strike 2', 'CS2', '#F97316', ARRAY['EU', 'NA', 'Asia']),
  ('valorant', 'Valorant', 'VAL', '#EF4444', ARRAY['Asia', 'NA', 'EU'])
on conflict (id) do nothing;
