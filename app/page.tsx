import { RsvpForm } from "./rsvp-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <header className="text-center">
        <p className="text-6xl" aria-hidden>🌳🧺☀️</p>
        <h1 className="mt-4 text-4xl font-extrabold text-green-800">Maple Street Summer Picnic</h1>
        <p className="mt-4 text-lg font-semibold">Saturday 12 June, 1 pm</p>
        <p className="text-lg">Maple Street Park</p>
        <p className="mt-2 text-stone-600">Hosted by Sam Rivera</p>
      </header>

      <section className="mt-8 rounded-2xl bg-white p-6 shadow-md sm:p-8">
        <RsvpForm />
      </section>
    </main>
  );
}
