-- One reply per email address, ignoring capital letters.
create unique index rsvps_email_once on public.rsvps (lower(email));
