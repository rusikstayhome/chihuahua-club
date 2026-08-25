"use client";

import { useState } from "react";
import { bugTicket } from "@/game/content/support";

/**
 * Anna's ticket, kept on screen while the player works.
 * Nobody should have to remember what the customer picked — real teams
 * keep the ticket open in the next tab, so we do the same.
 */
export function BugTicket({
  variant = "full",
}: {
  /** "full" = sidebar card with every fact, "compact" = one-line reminder */
  variant?: "full" | "compact";
}) {
  const [open, setOpen] = useState(true);

  if (variant === "compact") {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-role-support/30 bg-white px-4 py-2.5 text-xs shadow-card">
        <span className="font-mono font-semibold text-role-support">
          {bugTicket.id}
        </span>
        <span className="text-ink">{bugTicket.title}</span>
        <span className="text-ink-soft">
          {bugTicket.scenario.dog} · {bugTicket.scenario.service} ·{" "}
          {bugTicket.scenario.date} · {bugTicket.scenario.device}
        </span>
      </div>
    );
  }

  return (
    <aside className="h-fit rounded-2xl bg-white p-4 shadow-card lg:sticky lg:top-20">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-semibold text-role-support">
            Ticket {bugTicket.id}
          </p>
          <h3 className="text-sm font-bold text-ink">{bugTicket.title}</h3>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="rounded-md px-2 py-1 text-xs text-ink-soft hover:bg-surface"
        >
          {open ? "Hide" : "Show"}
        </button>
      </div>

      {open && (
        <>
          <div className="mt-3 flex items-start gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-role-support text-[11px] font-bold text-white">
              A
            </span>
            <p className="rounded-xl rounded-tl-sm bg-surface px-3 py-2 text-xs leading-relaxed text-ink">
              {bugTicket.quote}
            </p>
          </div>

          <dl className="mt-3 flex flex-col gap-1.5">
            {bugTicket.facts.map((f) => (
              <div
                key={f.label}
                className="rounded-lg bg-surface px-3 py-1.5 text-xs"
              >
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-soft">
                  {f.label}
                </dt>
                <dd className="text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
            Collected by you at the support desk. Everything the team knows
            about Anna’s problem is in here.
          </p>
        </>
      )}
    </aside>
  );
}
