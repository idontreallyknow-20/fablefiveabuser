# Orbit

A personal dashboard for the day: one big clock, three priorities, and the
rest of your life one click away, set over an animated scene that follows the
real weather and sky. Next.js, Tailwind and Supabase. Built by
[Joseph Leung](https://josephleung-site.vercel.app).

![Orbit's Today screen with example tasks: a large clock, three priorities, tasks due soon and task counts over a rainy city at night](docs/images/today.png)

*Today, running locally with example tasks and example weather.*

**See it without an account:** open `/preview` on
[the deployed app](https://aesthetic-inky-seven.vercel.app/preview), or run it
locally. Sign-ups are closed by default, because it is built for one owner.

## What it does

- **Today**: an oversized clock, live local weather, your next
  calendar event, and three priorities backed by a full backlog.
- **Orbit Guide**: deterministic, explainable priority recommendations (due
  dates, importance, deferrals, energy, time of day). No AI required.
- **Focus**: one task, a timer, music, and nothing else.
- **Ambient**: a composed idle screen with wake lock, burn-in protection, and
  late-night dimming. Starts automatically after inactivity.
- **Projects**: general projects with list and board views, plus NerfChess
  product and marketing pipelines with honest analytics.
- **Train**: calisthenics and gym logging with personal records and
  recovery notes.
- **Reflect**: low-pressure mental check-ins, self-care logging and
  journaling.
- **15 themes**, each with an original canvas scene. Most of them react to the
  live weather, the real position of the sun, or both. Rainy Midnight City is
  the default.
- **Multi-screen**: register each monitor, give it a role (Command Center,
  Calendar, Spotify, Ambient, and more), and changes sync live via Supabase
  Realtime.
- **Spotify** (Premium): playback control, multiple profiles, album-light.
- **Google Calendar**: two-way sync with loop prevention.
- **PWA**: installable on desktop and Android, with an offline shell.

## Stack

Next.js 16 (App Router, TypeScript) · Tailwind CSS v4 · Supabase (Auth,
Postgres with RLS, Realtime) · Open-Meteo · Spotify Web API · Google Calendar
API · Vercel. Unit tests run on Vitest.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in Supabase URL + anon key
npm run dev
```

Weather needs no key. Spotify, Google Calendar and the assistant stay off
until you add their keys.

To try the full app without a Supabase project, use the in-memory stand-in:

```bash
npm run mock:supabase        # listens on :54321
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 \
  NEXT_PUBLIC_SUPABASE_ANON_KEY=local npm run dev
```

The first account created becomes the owner (bootstrap); after that,
registration stays closed while `PUBLIC_SIGNUPS_ENABLED=false`.

## Commands

```bash
npm run dev        # dev server
npm run build      # production build
npm run start      # serve production build
npm run test       # unit tests (vitest)
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

## Documentation

- `docs/DESIGN.md`: binding art-direction brief and design tokens
- `docs/DEPLOYMENT.md`: Vercel + Supabase + OAuth setup, step by step
- `docs/research/`: the visual research and asset licensing reports
- `ASSET_CREDITS.md`: every third-party asset and its license
- `supabase/migrations/`: full schema with row level security

## Indexing

`/preview` and `/login` are the only pages search engines may index. The root
layout is `noindex`, and public pages opt in through `src/lib/site.ts`. The
site address comes from `NEXT_PUBLIC_APP_URL`.

## Credit

Made by [Joseph Leung](https://josephleung-site.vercel.app).
