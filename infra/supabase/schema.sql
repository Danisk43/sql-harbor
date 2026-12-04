-- SQLGames Supabase PostgreSQL Schema & Row-Level Security
-- Run this in your Supabase Dashboard -> SQL Editor.

create table if not exists public.user_games (
  id text primary key check (id ~ '^[a-z0-9-]+$' and id not in ('sql-harbor', 'sql-vault')),
  owner_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'Creator',
  title text not null check (char_length(title) between 1 and 80),
  tagline text not null default '' check (char_length(tagline) <= 240),
  badge text not null default 'Custom Game' check (char_length(badge) <= 40),
  hero_image text not null default './games/default-banner.svg',
  pack_json jsonb not null check (octet_length(pack_json::text) <= 524288),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.game_votes (
  game_id text not null references public.user_games(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (game_id, user_id)
);

-- Public read view aggregating vote counts
create or replace view public.community_games_with_votes as
select
  g.id,
  g.owner_id,
  g.author_name,
  g.title,
  g.tagline,
  g.badge,
  g.hero_image,
  g.pack_json,
  g.created_at,
  count(v.user_id)::int as vote_count
from public.user_games g
left join public.game_votes v on v.game_id = g.id
where g.is_hidden = false
group by g.id;

-- Enable Row-Level Security
alter table public.user_games enable row level security;
alter table public.game_votes enable row level security;

-- user_games policies
create policy "Public can read visible user games"
  on public.user_games for select
  using (is_hidden = false or auth.uid() = owner_id);

create policy "Authenticated users can publish their own games"
  on public.user_games for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "Owners can update their own games"
  on public.user_games for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can delete their own games"
  on public.user_games for delete
  to authenticated
  using (auth.uid() = owner_id);

-- game_votes policies
create policy "Public can read vote records"
  on public.game_votes for select
  using (true);

create policy "Authenticated users can cast their own vote"
  on public.game_votes for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Authenticated users can withdraw their own vote"
  on public.game_votes for delete
  to authenticated
  using (auth.uid() = user_id);
