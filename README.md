# Picnic RSVP

A small website where guests reply to an invitation, for the (made-up)
Maple Street Summer Picnic.

- `/` shows the event details and the RSVP form
- `/host` lists the replies and totals

Built with [Next.js](https://nextjs.org).

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

Replies are stored in [Supabase](https://supabase.com). Create a file called
`.env.local` in this folder with your own project's values (Git ignores it):

```bash
SUPABASE_URL=
SUPABASE_SECRET_KEY=
```

Create the table by linking your project and applying the migration
(Supabase CLI 3 or newer):

```bash
supabase link
supabase db push --remote
```

Then start the app:

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Check it

```bash
npm run check   # code style and types
npm run build   # production build
```

## Not ready for real guests yet

`/host` needs a password: set `HOST_PASSWORD` (12 characters or more) in
`.env.local`. Email addresses are not verified, and there are no automated tests.
