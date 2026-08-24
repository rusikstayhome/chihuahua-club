"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sobachkin } from "@/components/sobachkin/Sobachkin";
import { useGame } from "@/game/engine/store";

const roles = [
  { label: "Support", colorClass: "bg-role-support" },
  { label: "QA", colorClass: "bg-role-qa" },
  { label: "Design", colorClass: "bg-role-design" },
  { label: "Coding", colorClass: "bg-role-coding" },
  { label: "Automation", colorClass: "bg-role-automation" },
];

export default function LandingPage() {
  const started = useGame((s) => s.started);
  const finished = useGame((s) => s.finished);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const inProgress = hydrated && started && !finished;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-2xl text-center">
        <div className="mx-auto w-fit rounded-full bg-surface p-3 shadow-card">
          <Sobachkin pose="neutral" size={140} />
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-caramel">
          Sobachkin · Digital Career Playground
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Your first day at
          <br />
          Chihuahua Club
        </h1>

        <div className="mx-auto mt-6 max-w-md text-left">
          <div className="rounded-2xl rounded-tl-sm bg-white px-5 py-4 shadow-card">
            <p className="leading-relaxed text-ink">Something isn’t working.</p>
            <p className="mt-2 leading-relaxed text-ink">
              A customer is trying to book a grooming appointment for her
              Chihuahua, Lola.
            </p>
            <p className="mt-2 leading-relaxed text-ink">
              You don’t need any experience. I’ll help you figure things out.
            </p>
            <p className="mt-3 text-sm italic text-ink-soft">— Sobachkin</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Link
            href="/play"
            className="rounded-xl bg-ink px-8 py-3.5 text-base font-semibold text-cream shadow-pop transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-caramel"
          >
            {inProgress ? "Continue your first day" : "Start your first day"}
          </Link>
          <p className="text-xs text-ink-soft">
            About 45–60 minutes · No signup · Try 5 real digital roles
          </p>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2">
          {roles.map((r) => (
            <span
              key={r.label}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold text-white ${r.colorClass}`}
            >
              {r.label}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
