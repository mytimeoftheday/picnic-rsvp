// Temporary in-memory storage. A real database will replace this file later.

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

function sample(id: number, daysAgo: number, rsvp: NewRsvp): Rsvp {
  const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return { ...rsvp, id: `sample-${id}`, createdAt };
}

function sampleRsvps(): Rsvp[] {
  return [
    sample(1, 5, { name: "Priya Shah", email: "priya@example.com", attending: "yes", guests: 3, meal: "veggie", note: "We'll bring lemonade!" }),
    sample(2, 4, { name: "Marcus Bell", email: "marcus@example.com", attending: "maybe", guests: 2, meal: "chicken", note: "Depends on the football." }),
    sample(3, 3, { name: "Elena Novak", email: "elena@example.com", attending: "yes", guests: 1, meal: "vegan", note: "" }),
    sample(4, 2, { name: "Tom Okafor", email: "tom@example.com", attending: "no", guests: null, meal: null, note: "Away that weekend. Have fun!" }),
    sample(5, 1, { name: "Grace Lin", email: "grace@example.com", attending: "yes", guests: 4, meal: "chicken", note: "Two hungry kids coming." }),
  ];
}

// Kept on globalThis so the list survives code reloads during development.
const store = globalThis as typeof globalThis & { rsvps?: Rsvp[] };

function allRsvps(): Rsvp[] {
  return (store.rsvps ??= sampleRsvps());
}

export async function addRsvp(rsvp: NewRsvp): Promise<void> {
  allRsvps().push({ ...rsvp, id: crypto.randomUUID(), createdAt: new Date() });
}

export async function listRsvps(): Promise<Rsvp[]> {
  return [...allRsvps()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
