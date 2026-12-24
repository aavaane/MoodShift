-- MoodShift initial Supabase schema.
-- Apply in a new Supabase project after reviewing. RLS is enabled on every user-owned table.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mood_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mood text not null check (mood in ('Good','Calm','Loved','Okay','Low','Overwhelmed')),
  created_at timestamptz not null default now()
);

create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  due_on date,
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_on date not null default current_date,
  unique (habit_id, logged_on)
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  visibility text not null default 'public' check (visibility in ('public','private','invite')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.room_members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.mood_checkins enable row level security;
alter table public.diary_entries enable row level security;
alter table public.daily_goals enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.room_messages enable row level security;

create policy "profiles readable by authenticated users" on public.profiles for select to authenticated using (true);
create policy "users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "users insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);

create policy "own mood checkins" on public.mood_checkins for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own diary entries" on public.diary_entries for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own daily goals" on public.daily_goals for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own habits" on public.habits for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own habit logs" on public.habit_logs for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "public rooms readable" on public.rooms for select to authenticated using (visibility = 'public' or created_by = auth.uid() or exists (select 1 from public.room_members m where m.room_id = id and m.user_id = auth.uid()));
create policy "users read own memberships" on public.room_members for select to authenticated using (user_id = auth.uid());
create policy "users join public rooms" on public.room_members for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.rooms r where r.id = room_id and (r.visibility = 'public' or r.created_by = auth.uid())));
create policy "members read room messages" on public.room_messages for select to authenticated using (exists (select 1 from public.room_members m where m.room_id = room_id and m.user_id = auth.uid()));
create policy "members send room messages" on public.room_messages for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.room_members m where m.room_id = room_id and m.user_id = auth.uid()));

create index if not exists mood_checkins_user_created_idx on public.mood_checkins(user_id, created_at desc);
create index if not exists diary_entries_user_created_idx on public.diary_entries(user_id, created_at desc);
create index if not exists room_messages_room_created_idx on public.room_messages(room_id, created_at);
