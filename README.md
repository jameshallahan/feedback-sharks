# Sorrento Sharks - Feedback Tracker

A collaborative coaching feedback tool for the Sorrento Sharks football club.

## Features

- **Coach Selection** - Each coach selects their name to enter feedback
- **Per-Round Feedback** - Enter feedback for each player after every round
- **Head Coach Review** - Head coach views all feedback and composes summaries for players
- **Player Management** - Add/remove players as the roster changes each week
- **Round Management** - Add new rounds throughout the season

## Setup

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once created, go to **Settings > API** and copy your **Project URL** and **anon/public key**

### 2. Set Up the Database

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
3. Run the query to create all tables and seed the coaches

### 3. Configure Environment

Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Install and Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the app.

## Coaching Staff

- **Head Coach**: James Hallahan
- **Assistant Coaches**: David Flood, Fab Mastro, Leigh Treeby, Jack Falck

## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- [Supabase](https://supabase.com) (PostgreSQL)
- [Tailwind CSS](https://tailwindcss.com)
