"use server";

import { addRsvp, ATTENDING, MEALS } from "@/lib/rsvps";

export type FormValues = {
  name: string;
  email: string;
  attending: string;
  guests: string;
  meal: string;
  note: string;
};

export type FormState =
  | { status: "idle" }
  | { status: "error"; errors: Partial<Record<keyof FormValues | "form", string>>; values: FormValues }
  | { status: "sent"; name: string; attending: (typeof ATTENDING)[number] };

export async function submitRsvp(_previous: FormState, formData: FormData): Promise<FormState> {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const values: FormValues = {
    name: text("name"),
    email: text("email"),
    attending: text("attending"),
    guests: text("guests"),
    meal: text("meal"),
    note: text("note"),
  };

  // Always check on the server: the browser's checks can be skipped.
  const errors: Partial<Record<keyof FormValues, string>> = {};
  const attending = ATTENDING.find((option) => option === values.attending);
  const meal = MEALS.find((option) => option === values.meal);
  const guests = Number(values.guests);
  const coming = attending !== "no";

  if (!values.name || values.name.length > 100) errors.name = "Please enter your name (up to 100 characters).";
  if (values.email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Please enter a valid email address.";
  if (!attending) errors.attending = "Please tell us if you're coming.";
  if (coming && (!Number.isInteger(guests) || guests < 1 || guests > 6)) errors.guests = "Choose between 1 and 6 people.";
  if (coming && !meal) errors.meal = "Please pick a meal.";
  if (values.note.length > 500) errors.note = "Please keep your note under 500 characters.";

  if (!attending || Object.keys(errors).length > 0) {
    return { status: "error", errors, values };
  }

  const fail = (message: string): FormState => ({ status: "error", errors: { form: message }, values });
  // "website" is hidden from people; only form-filling bots type in it.
  if (text("website")) return fail("Sorry, we couldn't accept that reply.");

  try {
    const result = await addRsvp({
      name: values.name,
      email: values.email,
      attending,
      guests: coming ? guests : null,
      meal: coming ? (meal ?? null) : null,
      note: values.note,
    });
    if (result === "duplicate") return fail("We already have a reply for that email. To change it, please tell Sam.");
    if (result === "busy") return fail("Lots of replies are arriving. Please try again in a few minutes.");
  } catch (error) {
    console.error(error);
    return fail("Sorry, we couldn't save your reply. Please try again in a minute.");
  }

  return { status: "sent", name: values.name, attending };
}
