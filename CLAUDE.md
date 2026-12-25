@AGENTS.md

# Picnic RSVP

A small website for a made-up event, built by a beginner who wants to take it to
production properly. Explain things in plain language.

## The event

- **Maple Street Summer Picnic**
- Saturday 13 June, 1 pm
- Maple Street Park
- Hosted by Sam Rivera

## What the app does

- `/` (public): event details and an RSVP form with name, email, attending
  (yes / maybe / no), number of guests (1-6), meal choice (veggie / chicken /
  vegan) and an optional note. After sending, a friendly thank-you.
- `/host`: a simple table of all RSVPs, newest first, with totals (people
  coming, maybe, not coming).

Keep it simple and friendly-looking. One Next.js app.

### Choices made while building

- The guest number includes the person replying.
- If the answer is "no", the form hides guests and meal, and they are not stored.
- "Coming" and "maybe" totals count people (guests added up). "Not coming"
  counts replies.

## Database

- RSVPs are stored in the Supabase table `public.rsvps`, in two projects:
  `picnic-rsvp` (production, real guests) and `picnic-rsvp-dev` (development,
  made-up guests from `supabase/seed.sql`).
- This folder stays linked to `picnic-rsvp-dev`, and `.env.local` should point
  there (`python3 scripts/use-dev-db.py`). Production keys belong only in Vercel.
- Try migrations on dev first. Ask before touching production. Never load the
  seed into production (no `--include-seed` there).
- Keys are in `.env.local`: `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Never
  commit them, print them, or give them a `NEXT_PUBLIC_` name.
- Row Level Security is on with no policies. Only the server, using the secret
  key, can read and add rows.
- Change the database only through new files in `supabase/migrations`, then
  `supabase db push --remote` (preview with `--dry-run`). Ask before anything
  destructive.

## Current limits (not ready for production yet)

- `/host` asks for `HOST_PASSWORD` (any username), checked in `proxy.ts` and in
  the page. Set it with `python3 scripts/set-host-password.py`.
- One reply per email. The form has a hidden bot trap and allows 30 new replies
  per 10 minutes, which slows flooding but does not stop it.
- Email addresses are not verified, and there are no automated tests.

## Commands

Run these from this folder. Needs Node.js 22 or newer.

| What | Command |
| --- | --- |
| Install packages (first time) | `npm install` |
| Run while developing (http://localhost:3000) | `npm run dev` |
| Check code style and types | `npm run check` |
| Build for production | `npm run build` |
| Run the production build | `npm start` |

Before saying a change is done, run `npm run check` and `npm run build`.

## Where things are

- `app/page.tsx`: public page
- `app/rsvp-form.tsx`: the form and thank-you message
- `app/actions.ts`: receives the form and validates it on the server
- `app/host/page.tsx`: host page
- `lib/rsvps.ts`: RSVP types and Supabase reads and writes
- `supabase/migrations/`: database table definitions
