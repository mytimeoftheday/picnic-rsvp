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

## Current limits (not ready for production yet)

- RSVPs live **in memory** (`lib/rsvps.ts`), starting with 5 made-up samples.
  Restarting the app loses new RSVPs. A real database comes later. Do not deploy
  to serverless hosting before then: each server copy would have its own list.
- **No login.** Anyone who knows the address can open `/host` and see names and
  emails. Protect it before real people use the site.
- No spam or rate limiting on the form, and no automated tests.

## Commands

Run these from this folder. Needs Node.js 20.9 or newer.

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
- `lib/rsvps.ts`: RSVP types and storage (the part a database will replace)
