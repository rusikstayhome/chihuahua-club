"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ProfessionReveal } from "@/components/game/ProfessionReveal";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import { BookingApp } from "@/miniapps/booking/BookingApp";
import { useGame } from "@/game/engine/store";
import { DesignConfig } from "@/game/engine/types";

/** Tiny stylized thumbnails of three versions of the booking screen. */
function Thumb({
  variant,
  selected,
  onSelect,
  label,
}: {
  variant: "A" | "B" | "C";
  selected: boolean;
  onSelect: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full flex-col gap-2 rounded-2xl border-2 bg-white p-4 text-left transition-all ${
        selected
          ? "border-role-design shadow-pop"
          : "border-transparent shadow-card hover:border-surface-deep"
      }`}
    >
      <span className="text-sm font-bold text-ink">Version {variant}</span>
      <span className="sr-only">{label}</span>
      <div className="rounded-xl border border-[#E3E0D6] bg-[#FDFCF9] p-3" aria-hidden>
        {/* header */}
        <div className="mb-2 h-2 w-16 rounded bg-[#D8DFD9]" />
        {/* fields */}
        <div className="mb-1.5 h-3 w-full rounded bg-[#EDEFE9]" />
        <div className="mb-2 h-3 w-full rounded bg-[#EDEFE9]" />
        {/* date row */}
        <div className="mb-2 flex gap-1">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const unavailable = i === 1 || i === 4;
            const isSelected = i === 3;
            let cls = "bg-[#EDEFE9]";
            if (variant === "C") {
              if (isSelected) cls = "bg-[#4C9A5F]";
              else if (unavailable) cls = "bg-[#F5F5F2] opacity-40";
            } else {
              if (isSelected) cls = "bg-[#DDE3DE]";
              else if (unavailable) cls = "bg-[#E9EBE5]";
            }
            return <div key={i} className={`h-4 w-4 rounded ${cls}`} />;
          })}
        </div>
        {/* price + secondary competing (A, B) */}
        {variant !== "C" && (
          <div className="mb-2 flex items-center gap-2">
            <div className="h-3 w-10 rounded bg-[#3B4A3E]" />
            <div className="h-5 w-16 rounded-md border border-[#B9C4BB] bg-white" />
          </div>
        )}
        {/* CTA */}
        {variant === "A" && (
          <div className="h-5 w-14 rounded-md border border-[#B9C4BB] bg-white" />
        )}
        {variant === "B" && (
          <div className="h-4 w-12 rounded-md bg-[#4C9A5F]" />
        )}
        {variant === "C" && (
          <>
            <div className="h-7 w-full rounded-lg bg-[#4C9A5F]" />
            <div className="mt-1.5 h-2 w-14 rounded bg-[#D8DFD9]" />
          </>
        )}
      </div>
      <span className="text-xs text-ink-soft">{label}</span>
    </button>
  );
}

const COMPARE_OPTIONS: {
  id: "A" | "B" | "C";
  label: string;
  correct: boolean;
  feedback: string;
}[] = [
  {
    id: "A",
    label: "Everything has similar weight",
    correct: false,
    feedback:
      "Look at the booking button in Version A. Does it look more important than the pricing link next to it?",
  },
  {
    id: "B",
    label: "Colored button, but small and crowded",
    correct: false,
    feedback:
      "Version B colors the button — but it’s tiny, and the dates still all look the same. Glance at it for one second: is the next step obvious?",
  },
  {
    id: "C",
    label: "One clear main action",
    correct: true,
    feedback: "",
  },
];

export function DesignChapter() {
  const { design, designChoose, designConfigure, designComplete, nextChapter } =
    useGame();
  const [phase, setPhase] = useState<"compare" | "concept" | "editor" | "reveal">(
    design.completed ? "reveal" : design.comparisonSolved ? "editor" : "compare"
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<
    { ok: boolean; text: string }[] | null
  >(null);

  const cfg = design.configuration;

  if (phase === "reveal") {
    return <ProfessionReveal professionId="design" onContinue={nextChapter} />;
  }

  if (phase === "compare" || phase === "concept") {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <SobachkinSays pose="thinking">
          We found the bug. But even when booking works, this screen is
          surprisingly annoying. Three designers each proposed a version.
        </SobachkinSays>

        {phase === "compare" ? (
          <>
            <h2 className="text-lg font-bold text-ink">
              Which version makes the next action easiest to understand?
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {COMPARE_OPTIONS.map((o) => (
                <Thumb
                  key={o.id}
                  variant={o.id}
                  label={o.label}
                  selected={design.comparisonChoice === o.id}
                  onSelect={() => {
                    designChoose(o.id, o.correct);
                    if (o.correct) {
                      setFeedback(null);
                      setPhase("concept");
                    } else {
                      setFeedback(o.feedback);
                    }
                  }}
                />
              ))}
            </div>
            {feedback && (
              <SobachkinSays pose="suspicious">{feedback}</SobachkinSays>
            )}
          </>
        ) : (
          <>
            <SobachkinSays pose="happy">
              Exactly. The main action is easier to notice because it has
              stronger visual priority.
            </SobachkinSays>
            <div className="rounded-2xl border-l-4 border-role-design bg-white p-5 shadow-card">
              <p className="font-bold text-ink">Visual hierarchy</p>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                Visual hierarchy helps users understand what deserves attention
                first.
              </p>
            </div>
            <div className="self-end">
              <Button size="lg" onClick={() => setPhase("editor")}>
                Now improve our real screen
              </Button>
            </div>
          </>
        )}
      </div>
    );
  }

  // editor phase
  const rules: { ok: boolean; okText: string; warnText: string }[] = [
    {
      ok: cfg.buttonVariant === "primary",
      okText: "The primary action is easier to find.",
      warnText: "The booking button still doesn’t look like the main action.",
    },
    {
      ok: cfg.buttonSize !== "small",
      okText: "The booking button is comfortable to tap.",
      warnText: "The booking button is small for the most important action.",
    },
    {
      ok: cfg.distinguishDateStates,
      okText: "Available and unavailable dates are easier to distinguish.",
      warnText: "Available and unavailable dates still look almost identical.",
    },
    {
      ok: !cfg.secondaryProminent,
      okText: "The secondary action no longer competes with booking.",
      warnText: "The secondary action still competes with the booking button.",
    },
  ];
  const allOk = rules.every((r) => r.ok);

  function control<K extends keyof DesignConfig>(
    label: string,
    key: K,
    options: { value: DesignConfig[K]; label: string }[]
  ) {
    return (
      <div>
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {label}
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
          {options.map((o) => (
            <button
              key={String(o.value)}
              type="button"
              aria-pressed={cfg[key] === o.value}
              onClick={() => {
                setCheckResult(null);
                designConfigure({ [key]: o.value } as Partial<DesignConfig>);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                cfg[key] === o.value
                  ? "border-role-design bg-role-design text-white"
                  : "border-surface-deep bg-white text-ink hover:border-role-design"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <SobachkinSays pose="neutral">
        Your task: make the booking action easier to notice and the dates easier
        to understand. Change things and watch the screen react.
      </SobachkinSays>

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <div className="flex h-fit flex-col gap-4 rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-sm font-bold text-ink">Design tools</h3>
          {control("Book button size", "buttonSize", [
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
          ])}
          {control("Book button style", "buttonVariant", [
            { value: "text", label: "Text" },
            { value: "secondary", label: "Secondary" },
            { value: "primary", label: "Primary" },
          ])}
          {control("Button position", "buttonPosition", [
            { value: "top", label: "Top" },
            { value: "bottom", label: "Bottom" },
          ])}
          {control("Date states", "distinguishDateStates", [
            { value: false, label: "Same appearance" },
            { value: true, label: "Different appearance" },
          ])}
          {control("Secondary action", "secondaryProminent", [
            { value: true, label: "Visible" },
            { value: false, label: "Less prominent" },
          ])}
          <Button onClick={() => setCheckResult(rules.map((r) => ({ ok: r.ok, text: r.ok ? r.okText : r.warnText })))}>
            Check my design
          </Button>
        </div>

        <div>
          <p className="mb-2 text-center text-xs text-ink-soft">Live preview · mobile</p>
          <BookingApp device="mobile" design={cfg} bugActive={false} compact />
        </div>
      </div>

      {checkResult && (
        <div className="rounded-2xl bg-white p-5 shadow-card" aria-live="polite">
          <ul className="flex flex-col gap-1.5">
            {checkResult.map((r, i) => (
              <li key={i} className="text-sm text-ink">
                <span className={r.ok ? "text-role-qa" : "text-role-automation"}>
                  {r.ok ? "✓" : "⚠"}
                </span>{" "}
                {r.text}
              </li>
            ))}
          </ul>
          {allOk && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-role-qa">
                This screen finally knows what it wants people to do.
              </p>
              <Button
                size="lg"
                onClick={() => {
                  designComplete();
                  setPhase("reveal");
                }}
              >
                Ship this design
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
