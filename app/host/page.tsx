import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { isHost } from "@/lib/host-auth";
import { listRsvps, MEALS, type Attending, type Meal, type Rsvp } from "@/lib/rsvps";

export const metadata: Metadata = {
  title: "Host view · Maple Street Summer Picnic",
  robots: { index: false },
};

const badge: Record<Attending, string> = {
  yes: "bg-green-100 text-green-800",
  maybe: "bg-amber-100 text-amber-800",
  no: "bg-stone-200 text-stone-700",
};

export default function HostPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-green-800">Who&apos;s coming?</h1>
      <p className="text-stone-600">Maple Street Summer Picnic, host view</p>
      <Suspense fallback={<p className="mt-8">Loading RSVPs…</p>}>
        <Rsvps />
      </Suspense>
    </main>
  );
}

async function Rsvps() {
  await connection(); // read the list on every visit, not once at build time
  // Checked again here, so the list stays private even if proxy.ts is changed.
  if (!isHost((await headers()).get("authorization"))) {
    return <p className="mt-8">Host password needed.</p>;
  }
  const rsvps = await listRsvps().catch((error) => {
    console.error(error);
    return null;
  });
  if (!rsvps) {
    return <p role="alert" className="mt-8 text-red-700">Couldn&apos;t load the RSVPs. Check the terminal for details.</p>;
  }
  const people = (answer: Attending) =>
    rsvps.filter((r) => r.attending === answer).reduce((sum, r) => sum + (r.guests ?? 0), 0);

  return (
    <>
      <Dashboard
        coming={people("yes")}
        maybe={people("maybe")}
        notComing={rsvps.filter((r) => r.attending === "no").length}
        meals={MEALS.map((meal) => ({ meal, count: rsvps.filter((r) => r.meal === meal).length }))}
      />
      <Table rsvps={rsvps} />
    </>
  );
}

const mealStyle: Record<Meal, { emoji: string; bar: string }> = {
  veggie: { emoji: "🥕", bar: "bg-orange-500" },
  chicken: { emoji: "🍗", bar: "bg-rose-500" },
  vegan: { emoji: "🥑", bar: "bg-lime-600" },
};

function Dashboard({ coming, maybe, notComing, meals }: {
  coming: number;
  maybe: number;
  notComing: number;
  meals: { meal: Meal; count: number }[];
}) {
  const cards = [
    { label: "Coming", emoji: "🎉", value: coming, unit: "people", colours: "bg-green-700 text-white" },
    { label: "Maybe", emoji: "🤔", value: maybe, unit: "people", colours: "bg-amber-300 text-amber-950" },
    { label: "Not coming", emoji: "👋", value: notComing, unit: "replies", colours: "bg-stone-300 text-stone-900" },
  ];
  const most = Math.max(1, ...meals.map((m) => m.count)); // never divide by zero

  return (
    <section aria-label="Attendance summary" className="mt-6">
      <dl className="grid gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-2xl p-5 shadow-md ${card.colours}`}>
            <dt className="text-lg font-bold">
              <span aria-hidden>{card.emoji} </span>
              {card.label}
            </dt>
            <dd className="mt-1">
              <span className="text-5xl font-extrabold">{card.value}</span>{" "}
              <span className="font-semibold">{card.value === 1 ? card.unit === "people" ? "person" : "reply" : card.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 rounded-2xl bg-white p-5 shadow-md">
        <h2 className="text-lg font-bold">Meal choices</h2>
        <p className="text-sm text-stone-600">Number of replies (coming or maybe) that picked each meal</p>
        <ul className="mt-3 space-y-3">
          {meals.map(({ meal, count }) => (
            <li key={meal} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3">
              <span className="font-semibold capitalize">
                <span aria-hidden>{mealStyle[meal].emoji} </span>
                {meal}
              </span>
              <span aria-hidden className="h-5 overflow-hidden rounded-full bg-stone-100">
                <span className={`block h-full rounded-full ${mealStyle[meal].bar}`} style={{ width: `${(count / most) * 100}%` }} />
              </span>
              <span className="text-right font-bold">{count}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Table({ rsvps }: { rsvps: Rsvp[] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-md">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 bg-green-50">
          <tr>
            {["Name", "Email", "Coming?", "Guests", "Meal", "Note", "Received"].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {rsvps.map((r) => (
            <tr key={r.id} className="align-top">
              <td className="px-4 py-3 font-semibold">{r.name}</td>
              <td className="px-4 py-3">{r.email}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 capitalize ${badge[r.attending]}`}>{r.attending}</span>
              </td>
              <td className="px-4 py-3">{r.guests ?? "–"}</td>
              <td className="px-4 py-3 capitalize">{r.meal ?? "–"}</td>
              <td className="px-4 py-3">{r.note || "–"}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {r.createdAt.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
