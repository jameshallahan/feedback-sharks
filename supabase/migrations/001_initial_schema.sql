-- Sorrento Sharks Feedback Tracker - Initial Schema

-- Coaches (seeded, not user-managed)
create table coaches (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  is_head_coach boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Players (managed by coaches)
create table players (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  jersey_number integer,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- Rounds
create table rounds (
  id            uuid primary key default gen_random_uuid(),
  round_number  integer not null unique,
  date          date,
  opponent      text,
  created_at    timestamptz not null default now()
);

-- Feedback (one row per coach per player per round)
create table feedback (
  id            uuid primary key default gen_random_uuid(),
  coach_id      uuid not null references coaches(id) on delete cascade,
  player_id     uuid not null references players(id) on delete cascade,
  round_id      uuid not null references rounds(id) on delete cascade,
  feedback_text text not null default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (coach_id, player_id, round_id)
);

-- Player summaries (head coach composes these to pass on to players)
create table player_summaries (
  id            uuid primary key default gen_random_uuid(),
  round_id      uuid not null references rounds(id) on delete cascade,
  player_id     uuid not null references players(id) on delete cascade,
  summary_text  text not null default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (round_id, player_id)
);

-- Seed coaches
insert into coaches (name, is_head_coach) values
  ('James Hallahan', true),
  ('David Flood', false),
  ('Fab Mastro', false),
  ('Leigh Treeby', false),
  ('Jack Falck', false);

-- Seed Round 1
insert into rounds (round_number) values (1);
