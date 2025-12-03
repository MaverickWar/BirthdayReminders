# LumenDays — Special Event Reminder SaaS

LumenDays is a full-stack SaaS platform that helps people remember and personalize every meaningful moment—birthdays, anniversaries, religious holidays, pet milestones, and anything in between. Users capture events with rich context, configure reminder cadences, and let the platform orchestrate multi-channel delivery via email (SendGrid), SMS (Twilio), push (OneSignal), and in-app nudges.

## Product highlights

- **Guided onboarding:** capture name, event type, timezone, recurrence, gift notes, and hero imagery in a single composer.
- **Reminder intelligence:** per-event reminder schedules with offsets, quiet hours, lead times, and localized send windows.
- **Multi-channel delivery:** provider adapters for SendGrid, Twilio, and OneSignal plus in-app fallbacks.
- **Freemium controls:** enforce 10-event cap on Free plan and unlock unlimited events + advanced channels for Pro users.
- **Preference center:** manage default channels, timezone, and lead windows; API driven and synced to Prisma.
- **Operational telemetry:** reminder worker batches due jobs, logs provider responses, and retries failures.

## Architecture

| Layer            | Tech / Notes |
|------------------|--------------|
| UI / SSR         | Next.js 14 (App Router), Tailwind, React Query, custom UI primitives |
| Auth             | Firebase Auth (client) + Firebase Admin (API verification) with demo fallback |
| Database         | PostgreSQL via Prisma (Users, Events, ReminderSettings, ReminderJobs, NotificationLogs, Subscriptions) |
| Notifications    | Pluggable providers (SendGrid, Twilio, OneSignal) orchestrated from the Reminder Service |
| Scheduler        | `scripts/reminderWorker.ts` + `node-cron` for background processing |

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure environment**
   - Duplicate `.env.example` → `.env`.
   - Provide Postgres credentials, Firebase client + admin keys, and provider API tokens.
   - Optional: keep the `DEMO_USER_*` + `NEXT_PUBLIC_*` values to run without Firebase during local development.
3. **Provision the database**
   ```bash
   DATABASE_URL="postgresql://user:pass@localhost:5432/reminders?schema=public" \
   npm run prisma:generate
   npm run prisma:migrate -- --name init
   ```
4. **Run the web app**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` for the marketing site and `http://localhost:3000/dashboard` after signing in.
5. **Start the reminder worker** (processes due jobs every 2 minutes):
   ```bash
   npm run dev:worker
   # or run a single batch
   npm run reminders:run
   ```

## Core scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server (marketing + dashboard + API routes) |
| `npm run build && npm start` | Production build & start |
| `npm run lint` / `npm run typecheck` | Quality gates |
| `npm run prisma:generate` | Regenerate Prisma client |
| `npm run prisma:migrate` | Apply migrations in production |
| `npm run dev:worker` | Long-running reminder scheduler |
| `npm run reminders:run` | One-off reminder batch (cron-style job) |

## API overview

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/dashboard` | GET | Aggregated stats (events, reminders, subscription plan) |
| `/api/events` | GET / POST | List events or create with reminder settings |
| `/api/events/:id` | PATCH / DELETE | Update or delete specific events |
| `/api/preferences` | GET / PATCH | Manage reminder defaults (timezone, channels, lead times) |
| `/api/reminders/preview` | POST | Generate reminder schedule preview for composer |

All API calls expect a Firebase ID token (`Authorization: Bearer <token>`). When `DEMO_USER_*` env vars are configured, local requests can send `x-demo-user` to bypass Firebase for rapid prototyping.

## Notification providers

- **Email (SendGrid):** configurable sender, HTML + text fallback, resilient logging of `x-message-id` headers.
- **SMS (Twilio):** messaging service SID support with graceful degradation when credentials are missing.
- **Push (OneSignal):** alias-based targeting to keep client tokens decoupled from events.

Each provider only activates when the requisite API keys exist, allowing safe local execution without side effects.

## Deployment checklist

- Set production secrets (`DATABASE_URL`, Firebase admin credentials, SendGrid/Twilio/OneSignal keys).
- Run `npm run build` and `npm run prisma:migrate` as part of your release pipeline.
- Deploy a separate process (or serverless cron) executing `npm run reminders:run` on your desired cadence.

---

Questions or feature ideas? Open an issue or create a PR—LumenDays is built for iteration.
