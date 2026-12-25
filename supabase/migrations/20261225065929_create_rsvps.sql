-- One row per reply to the picnic invitation.
create table public.rsvps (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 100),
  email      text not null check (char_length(email) between 3 and 200),
  attending  text not null check (attending in ('yes', 'maybe', 'no')),
  guests     smallint check (guests between 1 and 6),
  meal       text check (meal in ('veggie', 'chicken', 'vegan')),
  note       text not null default '' check (char_length(note) <= 500),
  -- People who are coming (or might) give guests and meal; "no" gives neither.
  constraint guests_and_meal_match_answer check (
    (attending = 'no' and guests is null and meal is null)
    or (attending <> 'no' and guests is not null and meal is not null)
  )
);

-- Row Level Security on, with no policies: the public keys can read and write nothing.
alter table public.rsvps enable row level security;

-- Only our own server (using the secret key) may read and add replies.
revoke all on table public.rsvps from anon, authenticated, service_role;
grant select, insert on table public.rsvps to service_role;
