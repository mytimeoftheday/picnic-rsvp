// RSVPs are stored in the Supabase table "rsvps" (see supabase/migrations).

import "server-only";
import { createClient } from "@supabase/supabase-js";

export const ATTENDING = ["yes", "maybe", "no"] as const;
export const MEALS = ["veggie", "chicken", "vegan"] as const;

export type Attending = (typeof ATTENDING)[number];
export type Meal = (typeof MEALS)[number];

export type NewRsvp = {
  name: string;
  email: string;
  attending: Attending;
  guests: number | null; // null when not coming
  meal: Meal | null; // null when not coming
  note: string;
};

export type Rsvp = NewRsvp & { id: string; createdAt: Date };

// Server only: the secret key can bypass Row Level Security, so it must never
// reach the browser. Never rename these variables to start with NEXT_PUBLIC_.
function table() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local");
  }
  return createClient(url, key, { auth: { persistSession: false } }).from("rsvps");
}

// A simple brake on form flooding: at most this many new replies per 10 minutes.
const MAX_RECENT = 30;

export async function addRsvp(rsvp: NewRsvp): Promise<"saved" | "duplicate" | "busy"> {
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const recent = await table().select("id", { count: "exact", head: true }).gte("created_at", since);
  if (recent.error) throw new Error(`Could not count RSVPs: ${recent.error.message}`);
  if ((recent.count ?? 0) >= MAX_RECENT) return "busy";

  const { error } = await table().insert(rsvp);
  if (error?.code === "23505") return "duplicate"; // this email has already replied
  if (error) throw new Error(`Could not save RSVP: ${error.message}`);
  return "saved";
}

export async function listRsvps(): Promise<Rsvp[]> {
  // Supabase returns at most 1000 rows at a time, so read in pages.
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await table()
      .select("id, created_at, name, email, attending, guests, meal, note")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(`Could not load RSVPs: ${error.message}`);
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows.map(({ created_at, ...row }) => ({ ...(row as Omit<Rsvp, "createdAt">), createdAt: new Date(created_at) }));
}
