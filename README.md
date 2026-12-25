# Picnic RSVP

A small website where guests reply to an invitation, for the (made-up)
Maple Street Summer Picnic.

- `/` shows the event details and the RSVP form
- `/host` lists the replies and totals

Built with [Next.js](https://nextjs.org).

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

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

There is no login, so anyone who can reach `/host` can see names and emails.
