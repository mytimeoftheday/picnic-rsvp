import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { listRsvps, type Attending, type Rsvp } from "@/lib/rsvps";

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
  const rsvps = await listRsvps().catch((error) => {
    console.error(error);
    return null;
  });
  if (!rsvps) {
    return <p role="alert" className="mt-8 text-red-700">Couldn&apos;t load the RSVPs. Check the terminal for details.</p>;
  }
  const people = (answer: Attending) =>
    rsvps.filter((r) => r.attending === answer).reduce((sum, r) => sum + (r.guests ?? 0), 0);

  const totals = [
    { label: "People coming", value: people("yes") },
    { label: "People maybe", value: people("maybe") },
    { label: "Replies not coming", value: rsvps.filter((r) => r.attending === "no").length },
  ];

  return (
    <>
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {totals.map((total) => (
          <div key={total.label} className="rounded-2xl bg-white p-4 shadow-md">
            <dt className="text-stone-600">{total.label}</dt>
            <dd className="text-4xl font-extrabold">{total.value}</dd>
          </div>
        ))}
      </dl>
      <Table rsvps={rsvps} />
    </>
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
