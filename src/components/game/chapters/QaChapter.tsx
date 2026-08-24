"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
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
  "Opened booking",
  "Selected Lola",
  "Selected Grooming",
  "Selected Saturday",
  "Pressed “Book appointment”",
];
// shown shuffled (deterministically) so arranging them is a real task
const STEP_POOL = [
  "Selected Saturday",
  "Opened booking",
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
        steps={qa.reportSteps}
        expected={qa.reportExpected}
        actual={qa.reportActual}
        error={reportError}
        onChange={(patch) => {
          setReportError(null);
          qaSetReport(patch);
        }}
        onSubmit={() => {
          const stepsOk =
            qa.reportSteps.length === CORRECT_STEPS.length &&
            qa.reportSteps.every((s, i) => s === CORRECT_STEPS[i]);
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
          computer. Convenient. Let’s reproduce it ourselves — try to make
          Anna’s problem happen right here.
        </SobachkinSays>
      ) : (
        <SobachkinSays pose="proud">
          Bug found 🐾 Good. Now we need to explain it so someone else can
          reproduce it too.
        </SobachkinSays>
      )}

      <div className="flex items-center justify-between gap-3">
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

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <SobachkinSays pose="thinking">
        A good bug report is a recipe: anyone can follow it and get the same
        bug. Build yours below.
      </SobachkinSays>

      <div className="rounded-2xl bg-white p-6 shadow-card">
        <h3 className="font-semibold text-ink">What did you do?</h3>
        <p className="mt-1 text-xs text-ink-soft">
          Tap the steps in the order you did them.
        </p>
        <ol className="mt-3 flex min-h-10 flex-col gap-1.5">
          {steps.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => onChange({ steps: steps.filter((x) => x !== s) })}
                className="w-full rounded-lg bg-surface px-3 py-2 text-left text-sm text-ink hover:bg-surface-deep"
                title="Remove step"
              >
                <span className="mr-2 font-bold text-role-qa">{i + 1}.</span>
                {s} <span className="float-right text-ink-soft">✕</span>
              </button>
            </li>
          ))}
        </ol>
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
              onClick={() => onChange({ expected: o })}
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
              onClick={() => onChange({ actual: o })}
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
