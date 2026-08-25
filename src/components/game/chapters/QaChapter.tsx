"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { BugTicket } from "@/components/game/BugTicket";
import { OrderedStepList } from "@/components/game/OrderedStepList";
import { ProfessionReveal } from "@/components/game/ProfessionReveal";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import {
  BookingApp,
  BookingEvent,
  isSaturday,
  isSunday,
  mediocreDesign,
} from "@/miniapps/booking/BookingApp";
import { useGame } from "@/game/engine/store";

const CORRECT_STEPS = [
  "Opened booking on an iPhone",
  "Selected Lola",
  "Selected Grooming",
  "Selected Saturday",
  "Pressed “Book appointment”",
];
// shown shuffled (deterministically) so arranging them is a real task
const STEP_POOL = [
  "Selected Saturday",
  "Opened booking on an iPhone",
  "Pressed “Book appointment”",
  "Selected Lola",
  "Selected Grooming",
];

const EXPECTED_OPTIONS = [
  "Booking confirmation should appear",
  "The page should close",
  "Nothing should happen",
];
const ACTUAL_OPTIONS = [
  "Nothing happened",
  "Booking was created twice",
  "Error message appeared",
];

export function QaChapter() {
  const {
    qa,
    qaRecordScenario,
    qaMarkReproduced,
    qaSetReport,
    qaCompleteReport,
    nextChapter,
  } = useGame();
  const [phase, setPhase] = useState<"sandbox" | "report" | "reveal">(
    qa.bugReportCompleted ? "reveal" : qa.reproducedBug ? "report" : "sandbox"
  );
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [lastOutcome, setLastOutcome] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  // A save from an older wording could hold steps that no longer exist.
  const reportSteps = qa.reportSteps.filter((s) => STEP_POOL.includes(s));

  function handleEvent(e: BookingEvent) {
    if (e.type !== "book") return;
    const day = e.value.day;
    qaRecordScenario({
      device,
      day:
        day === null
          ? "none"
          : isSaturday(day)
            ? "saturday"
            : isSunday(day)
              ? "sunday"
              : "weekday",
      complete: e.outcome !== "incomplete",
      outcome:
        e.outcome === "incomplete" ? "blocked" : e.outcome,
    });
    if (e.outcome === "nothing") {
      setLastOutcome("nothing");
      qaMarkReproduced();
    } else if (e.outcome === "confirmed") {
      setLastOutcome("confirmed");
    } else {
      setLastOutcome("incomplete");
    }
  }

  if (phase === "reveal") {
    return <ProfessionReveal professionId="qa" onContinue={nextChapter} />;
  }

  if (phase === "report") {
    return (
      <BugReportBuilder
        steps={reportSteps}
        expected={qa.reportExpected}
        actual={qa.reportActual}
        error={reportError}
        onChange={(patch) => {
          setReportError(null);
          qaSetReport(patch);
        }}
        onSubmit={() => {
          const stepsOk =
            reportSteps.length === CORRECT_STEPS.length &&
            reportSteps.every((s, i) => s === CORRECT_STEPS[i]);
          const expectedOk = qa.reportExpected === EXPECTED_OPTIONS[0];
          const actualOk = qa.reportActual === ACTUAL_OPTIONS[0];
          if (stepsOk && expectedOk && actualOk) {
            qaCompleteReport();
            setPhase("reveal");
          } else if (!stepsOk) {
            setReportError(
              "Hm — could someone follow these steps exactly and end up where you did? Check the order."
            );
          } else {
            setReportError(
              "Almost. Re-read the expected and actual results — do they match what you saw?"
            );
          }
        }}
      />
    );
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      {!qa.reproducedBug ? (
        <SobachkinSays pose="suspicious">
          Anna says it doesn’t work. The developer says it works on their
          computer. Convenient. Let’s reproduce it ourselves — Anna’s ticket is
          right next to the app, so try to make her problem happen right here.
        </SobachkinSays>
      ) : (
        <SobachkinSays pose="proud">
          Bug found 🐾 Good. Now we need to explain it so someone else can
          reproduce it too.
        </SobachkinSays>
      )}

      <div className="grid gap-5 lg:grid-cols-[17rem_1fr]">
        {/* the full card has room only beside the app; narrow screens get the
            one-line version so the app itself stays above the fold */}
        <div className="lg:hidden">
          <BugTicket variant="compact" />
        </div>
        <div className="hidden lg:block">
          <BugTicket />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex rounded-xl bg-surface p-1"
              role="group"
              aria-label="Device view"
            >
              {(["desktop", "mobile"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={device === d}
                  onClick={() => setDevice(d)}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                    device === d
                      ? "bg-white text-ink shadow-card"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {d === "desktop" ? "🖥 Desktop view" : "📱 Mobile view"}
                </button>
              ))}
            </div>
            <p className="text-xs text-ink-soft">
              Attempts: {qa.testedScenarios.length}
            </p>
          </div>

          <BookingApp
            device={device}
            design={mediocreDesign}
            bugActive
            onEvent={handleEvent}
          />

          <p className="text-center text-[11px] text-ink-soft">
            Changed your mind? Tap a selected option again to unselect it, or
            use “↺ Clear form” to start the scenario over.
          </p>

          <div aria-live="polite">
            {lastOutcome === "nothing" && (
              <div className="mx-auto max-w-md rounded-xl border-2 border-role-qa/40 bg-white p-4 text-center shadow-card">
                <p className="font-bold text-role-qa">
                  You pressed the button… and nothing happened.
                </p>
                <p className="mt-1 text-sm text-ink">
                  That’s exactly what Anna described.
                </p>
              </div>
            )}
            {lastOutcome === "confirmed" && !qa.reproducedBug && (
              <p className="text-center text-sm text-ink-soft">
                The booking worked here. That’s not it — what else could be
                different from Anna’s situation?
              </p>
            )}
          </div>

          {qa.reproducedBug && (
            <div className="self-end">
              <Button size="lg" onClick={() => setPhase("report")}>
                Describe the bug
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BugReportBuilder({
  steps,
  expected,
  actual,
  error,
  onChange,
  onSubmit,
}: {
  steps: string[];
  expected: string | null;
  actual: string | null;
  error: string | null;
  onChange: (patch: {
    steps?: string[];
    expected?: string | null;
    actual?: string | null;
  }) => void;
  onSubmit: () => void;
}) {
  const remaining = STEP_POOL.filter((s) => !steps.includes(s));
  const complete = steps.length === STEP_POOL.length && expected && actual;

  function reorder(from: number, to: number) {
    const next = [...steps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange({ steps: next });
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <SobachkinSays pose="thinking">
        A good bug report is a recipe: anyone can follow it and get the same
        bug. Build yours below.
      </SobachkinSays>

      <BugTicket variant="compact" />

      <div className="rounded-2xl bg-white p-6 shadow-card">
        <h3 className="font-semibold text-ink">What did you do?</h3>
        <p className="mt-1 text-xs text-ink-soft">
          Add the steps, then put them in the order you did them — drag a step,
          or use ↑ ↓. ✕ removes it.
        </p>
        <div className="mt-3 min-h-10">
          <OrderedStepList
            steps={steps.map((s) => ({ id: s, label: s }))}
            onReorder={reorder}
            onRemove={(i) => onChange({ steps: steps.filter((_, j) => j !== i) })}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {remaining.map((s) => (
            <Button
              key={s}
              variant="secondary"
              size="sm"
              onClick={() => onChange({ steps: [...steps, s] })}
            >
              + {s}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-card">
        <h3 className="font-semibold text-ink">What did you expect?</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXPECTED_OPTIONS.map((o) => (
            <Button
              key={o}
              variant={expected === o ? "primary" : "secondary"}
              size="sm"
              title={expected === o ? "Click again to unselect" : undefined}
              onClick={() => onChange({ expected: expected === o ? null : o })}
            >
              {o}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-card">
        <h3 className="font-semibold text-ink">What actually happened?</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {ACTUAL_OPTIONS.map((o) => (
            <Button
              key={o}
              variant={actual === o ? "primary" : "secondary"}
              size="sm"
              title={actual === o ? "Click again to unselect" : undefined}
              onClick={() => onChange({ actual: actual === o ? null : o })}
            >
              {o}
            </Button>
          ))}
        </div>
      </div>

      {complete && (
        <div className="rounded-2xl border-2 border-role-qa/30 bg-white p-6 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-role-qa">
            Bug report preview
          </p>
          <h4 className="mt-2 font-bold text-ink">
            Booking button does nothing on mobile when Saturday is selected
          </h4>
          <p className="mt-3 text-xs font-semibold text-ink-soft">Steps</p>
          <ol className="mt-1 list-decimal pl-5 text-sm text-ink">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 text-xs font-semibold text-ink-soft">Expected</p>
          <p className="text-sm text-ink">{expected}</p>
          <p className="mt-2 text-xs font-semibold text-ink-soft">Actual</p>
          <p className="text-sm text-ink">{actual}</p>
        </div>
      )}

      {error && (
        <p className="text-sm text-ink" aria-live="polite">
          🐾 {error}
        </p>
      )}

      <div className="self-end">
        <Button size="lg" disabled={!complete} onClick={onSubmit}>
          File the bug report
        </Button>
      </div>
    </div>
  );
}
