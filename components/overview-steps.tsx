"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { months } from "@/lib/roadmap";

export function OverviewSteps({ steps }: { steps: string[][] }) {
  const { secret } = useProgress();
  return (
    <ol className="space-y-3">
      {(secret?.steps ?? steps).map(([when, text], i) => (
        <li key={when} data-month={i} className="card grid gap-x-8 gap-y-2 px-6 py-6 md:grid-cols-[200px_1fr]">
          <h2 className="text-[18px] font-semibold text-month-text">{when}</h2>
          <div>
            <p>{text}</p>
            <Link href={`/#${months[i].id}`} className="mt-3 inline-flex h-11 items-center rounded-full bg-well px-5 text-[15px] font-semibold">
              Ver o calendário do {months[i].name.toLowerCase()}
            </Link>
          </div>
        </li>
      ))}
    </ol>
  );
}
