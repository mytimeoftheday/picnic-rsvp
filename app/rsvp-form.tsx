"use client";

import { useActionState, useState } from "react";
import { submitRsvp, type FormState } from "./actions";

const field = "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 focus:border-green-600 focus:outline-2 focus:outline-green-600";

const thanks = {
  yes: "Wonderful! We can't wait to see you at the park.",
  maybe: "No problem. We hope you can make it!",
  no: "Sorry you can't make it. We'll miss you!",
};

export function RsvpForm() {
  // Changing the key gives a fresh, empty form for another reply.
  const [round, setRound] = useState(0);
  return <Form key={round} onReset={() => setRound(round + 1)} />;
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(submitRsvp, { status: "idle" });
  const [attending, setAttending] = useState("yes");

  if (state.status === "sent") {
    return (
      <div role="status" className="text-center">
        <p className="text-5xl" aria-hidden>🧺</p>
        <h2 className="mt-3 text-2xl font-bold">Thank you, {state.name}!</h2>
        <p className="mt-2 text-stone-600">{thanks[state.attending]}</p>
        <button type="button" onClick={onReset} className="mt-6 font-semibold text-green-700 underline">
          Send another RSVP
        </button>
      </div>
    );
  }

  const values = state.status === "error" ? state.values : undefined;
  const errors = state.status === "error" ? state.errors : {};
  const error = (message?: string) => message && <p className="mt-1 text-sm text-red-700">{message}</p>;

  return (
    <form action={formAction} className="space-y-5">
      <h2 className="text-2xl font-bold">Will you join us?</h2>

      <label className="block font-semibold">
        Name
        <input name="name" required maxLength={100} autoComplete="name" defaultValue={values?.name} className={field} />
        {error(errors.name)}
      </label>

      <label className="block font-semibold">
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={values?.email} className={field} />
        {error(errors.email)}
      </label>

      <fieldset>
        <legend className="font-semibold">Are you coming?</legend>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {[["yes", "Yes"], ["maybe", "Maybe"], ["no", "No"]].map(([value, label]) => (
            <label key={value} className="cursor-pointer rounded-lg border border-stone-300 bg-white py-2 text-center has-checked:border-green-700 has-checked:bg-green-100 has-focus-visible:outline-2 has-focus-visible:outline-green-600">
              <input
                type="radio"
                name="attending"
                value={value}
                // React resets the form after sending, so the default must follow the choice.
                defaultChecked={attending === value}
                onChange={() => setAttending(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
        {error(errors.attending)}
      </fieldset>

      {attending !== "no" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block font-semibold">
            How many people, including you?
            <select name="guests" key={values?.guests} defaultValue={values?.guests || "1"} className={field}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            {error(errors.guests)}
          </label>

          <label className="block font-semibold">
            Meal choice
            <select name="meal" key={values?.meal} defaultValue={values?.meal || "veggie"} className={field}>
              <option value="veggie">Veggie</option>
              <option value="chicken">Chicken</option>
              <option value="vegan">Vegan</option>
            </select>
            {error(errors.meal)}
          </label>
        </div>
      )}

      <label className="block font-semibold">
        Note <span className="font-normal text-stone-500">(optional)</span>
        <textarea name="note" rows={3} maxLength={500} defaultValue={values?.note} className={field} />
        {error(errors.note)}
      </label>

      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <p className="text-sm text-stone-600">
        Your details are only used to plan this picnic and are seen by the organisers. To change or remove your reply, tell Sam.
      </p>

      {errors.form && <p role="alert" className="text-red-700">{errors.form}</p>}

      <button type="submit" disabled={pending} className="w-full rounded-full bg-green-700 py-3 font-bold text-white hover:bg-green-800 disabled:opacity-60">
        {pending ? "Sending…" : "Send RSVP"}
      </button>
    </form>
  );
}
