"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { BugTicket } from "@/components/game/BugTicket";
import { OrderedStepList } from "@/components/game/OrderedStepList";
import { ProfessionReveal } from "@/components/game/ProfessionReveal";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import {
  BookingApp,
  BookingEvent,
  BookingValue,
  emptyBooking,
  improvedDesign,
  isSaturday,
} from "@/miniapps/booking/BookingApp";
import { useGame } from "@/game/engine/store";

type Block = {
  id: string;
  category: "Navigate" | "Select" | "Action" | "Check";
  label: string;
};

const BLOCKS: Block[] = [
  { id: "open", category: "Navigate", label: "Open booking page" },
  { id: "lola", category: "Select", label: "Select Lola" },
  { id: "grooming", category: "Select", label: "Select Grooming" },
  { id: "saturday", category: "Select", label: "Select Saturday" },
  { id: "click", category: "Action", label: "Click “Book appointment”" },
  { id: "expect-confirm", category: "Check", label: "Confirmation appears" },
  { id: "expect-error", category: "Check", label: "Error appears" },
  { id: "expect-gone", category: "Check", label: "Button disappears" },
];

const CATEGORY_COLORS: Record<Block["category"], string> = {
  Navigate: "border-role-support text-role-support",
  Select: "border-role-qa text-role-qa",
  Action: "border-role-design text-role-design",
  Check: "border-role-automation text-role-automation",
};

type StepResult = "pending" | "running" | "pass" | "fail";

/**
 * Deterministic test simulator. The "test environment" pre-fills service and
 * time, so the test focuses on Anna's scenario: Lola + Saturday + Book.
 */
function simulate(blockIds: string[]): {
  results: ("pass" | "fail")[];
  passed: boolean;
  failReason: string | null;
} {
  let opened = false;
  let value: BookingValue = { ...emptyBooking };
  let confirmed = false;
  const results: ("pass" | "fail")[] = [];
  let failReason: string | null = null;

  for (const id of blockIds) {
    if (failReason) {
      results.push("fail");
      continue;
    }
    if (id !== "open" && !opened) {
      results.push("fail");
      failReason = "The browser had no page open yet. Tests usually start by opening the page.";
      continue;
    }
    switch (id) {
      case "open":
        opened = true;
        value = { ...emptyBooking, service: "Full Grooming", time: "11:00 AM" };
        confirmed = false;
        results.push("pass");
        break;
      case "lola":
        value.dog = "Lola";
        results.push("pass");
        break;
      case "grooming":
        value.service = "Full Grooming";
        results.push("pass");
        break;
      case "saturday":
        value.day = 5;
        results.push("pass");
        break;
      case "click":
        if (value.dog && value.day !== null) confirmed = true;
        results.push("pass");
        break;
      case "expect-confirm":
        if (confirmed) results.push("pass");
        else {
          results.push("fail");
          failReason =
            "No confirmation appeared — the booking was never completed. Did the test select a dog and a date before clicking?";
        }
        break;
      case "expect-error":
        results.push("fail");
        failReason =
          "The test expected an error, but no error appeared. The fixed product books successfully — check for the confirmation instead.";
        break;
      case "expect-gone":
        results.push("fail");
        failReason =
          "The button didn’t disappear — that’s not what the product does. Check for the confirmation instead.";
        break;
      default:
        results.push("fail");
        failReason = "Unknown step.";
    }
  }
  const hasCheck = blockIds.some((b) => b.startsWith("expect"));
  if (!failReason && !hasCheck) {
    failReason =
      "The steps ran, but the test never checked anything. Without a check, it can’t detect a broken product.";
  }
  return {
    results,
    passed: !failReason && results.every((r) => r === "pass"),
    failReason,
  };
}

const MANUAL_STEPS = [
  "Open booking",
  "Choose Lola",
  "Select Saturday",
  "Click “Book appointment”",
  "Verify the confirmation",
];

export function AutomationChapter() {
  const {
    automation,
    automationManualDone,
    automationSetBlocks,
    automationTestPassed,
    nextChapter,
  } = useGame();
  const [phase, setPhase] = useState<
    "manual" | "math" | "builder" | "code" | "reveal"
  >(automation.testPassed ? "reveal" : automation.manualTestDone ? "builder" : "manual");

  // ---- manual phase state
  const [manualChecks, setManualChecks] = useState<boolean[]>([
    true,
    false,
    false,
    false,
    false,
  ]);
  const [manualNote, setManualNote] = useState<string | null>(null);

  function handleManualEvent(e: BookingEvent) {
    // Unselecting in the app un-ticks the checklist: it mirrors the app, it
    // doesn't score the player.
    if (e.type === "clear") {
      setManualChecks([true, false, false, false, false]);
      setManualNote(null);
    }
    if (e.type === "select") {
      if (e.field === "dog")
        setManualChecks((c) => [c[0], e.value === "Lola", c[2], c[3], c[4]]);
      if (e.field === "day")
        setManualChecks((c) => [
          c[0],
          c[1],
          e.value !== null && isSaturday(Number(e.value)),
          c[3],
          c[4],
        ]);
    }
    if (e.type === "book") {
      if (
        e.outcome === "confirmed" &&
        e.value.dog === "Lola" &&
        e.value.day !== null &&
        isSaturday(e.value.day)
      ) {
        setManualChecks([true, true, true, true, true]);
        setManualNote(null);
      } else if (e.outcome === "confirmed") {
        setManualNote(
          "It booked — but we’re re-checking Anna’s exact scenario: Lola on a Saturday."
        );
      }
    }
  }
  const manualDone = manualChecks.every(Boolean);

  // ---- builder / run state
  const [blocks, setBlocks] = useState<string[]>(automation.blocks);
  const [runState, setRunState] = useState<{
    stepStates: StepResult[];
    running: boolean;
    finished: boolean;
    passed: boolean;
    failReason: string | null;
    liveValue: BookingValue;
    liveConfirmed: boolean;
    highlight: "dog" | "service" | "day" | "time" | "book" | null;
  } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timerRef.current.forEach(clearTimeout), []);

  function runTest() {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];
    automationSetBlocks(blocks);
    const sim = simulate(blocks);
    const stepStates: StepResult[] = blocks.map(() => "pending");
    setRunState({
      stepStates: [...stepStates],
      running: true,
      finished: false,
      passed: false,
      failReason: null,
      liveValue: { ...emptyBooking },
      liveConfirmed: false,
      highlight: null,
    });

    // replay the simulation step by step for the visual browser
    let value: BookingValue = { ...emptyBooking };
    let confirmed = false;
    blocks.forEach((id, i) => {
      const t1 = setTimeout(() => {
        setRunState((s) =>
          s
            ? {
                ...s,
                stepStates: s.stepStates.map((st, j) =>
                  j === i ? "running" : st
                ),
                highlight:
                  id === "lola"
                    ? "dog"
                    : id === "grooming"
                      ? "service"
                      : id === "saturday"
                        ? "day"
                        : id === "click"
                          ? "book"
                          : null,
              }
            : s
        );
      }, i * 900);
      const t2 = setTimeout(
        () => {
          if (id === "open") {
            value = { ...emptyBooking, service: "Full Grooming", time: "11:00 AM" };
            confirmed = false;
          }
          if (id === "lola") value = { ...value, dog: "Lola" };
          if (id === "grooming") value = { ...value, service: "Full Grooming" };
          if (id === "saturday") value = { ...value, day: 5 };
          if (id === "click" && value.dog && value.day !== null) confirmed = true;
          const snapshotValue = { ...value };
          const snapshotConfirmed = confirmed;
          setRunState((s) =>
            s
              ? {
                  ...s,
                  stepStates: s.stepStates.map((st, j) =>
                    j === i ? sim.results[i] : st
                  ),
                  liveValue: snapshotValue,
                  liveConfirmed: snapshotConfirmed,
                }
              : s
          );
        },
        i * 900 + 650
      );
      timerRef.current.push(t1, t2);
    });
    const tEnd = setTimeout(
      () => {
        setRunState((s) =>
          s
            ? {
                ...s,
                running: false,
                finished: true,
                passed: sim.passed,
                failReason: sim.failReason,
                highlight: null,
              }
            : s
        );
        if (sim.passed) automationTestPassed();
      },
      blocks.length * 900 + 800
    );
    timerRef.current.push(tEnd);
  }

  if (phase === "reveal") {
    return (
      <ProfessionReveal professionId="automation" onContinue={nextChapter} />
    );
  }

  if (phase === "manual") {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-5">
        <SobachkinSays pose="happy">
          The bug has been fixed. Great. We tested it. It works. …Until someone
          accidentally breaks it again next Tuesday. First — test the fix by
          hand one more time, exactly like Anna would.
        </SobachkinSays>
        <BugTicket variant="compact" />
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <div className="h-fit rounded-2xl bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Manual check</h3>
            <ol className="mt-3 flex flex-col gap-2">
              {MANUAL_STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2 text-sm">
                  <span
                    aria-hidden
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      manualChecks[i]
                        ? "bg-role-qa text-white"
                        : "bg-surface text-ink-soft"
                    }`}
                  >
                    {manualChecks[i] ? "✓" : i + 1}
                  </span>
                  <span className={manualChecks[i] ? "text-ink" : "text-ink-soft"}>
                    {s}
                  </span>
                </li>
              ))}
            </ol>
            {manualNote && (
              <p className="mt-3 text-xs text-ink-soft" aria-live="polite">
                {manualNote}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <BookingApp
              device="mobile"
              design={improvedDesign}
              bugActive={false}
              onEvent={handleManualEvent}
            />
            <p className="text-center text-[11px] text-ink-soft">
              Tap a selected option again to unselect it, or use “↺ Clear form”.
            </p>
          </div>
        </div>
        {manualDone && (
          <div className="flex flex-col gap-4">
            <SobachkinSays pose="neutral">
              Works. Now imagine doing this after every product update.
            </SobachkinSays>
            <div className="self-end">
              <Button size="lg" onClick={() => setPhase("math")}>
                …how often is that?
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phase === "math") {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-5">
        <div className="rounded-2xl bg-white p-8 text-center shadow-card">
          <p className="text-4xl font-bold text-ink">20</p>
          <p className="text-sm text-ink-soft">releases per month</p>
          <p className="my-3 text-2xl text-ink-soft">×</p>
          <p className="text-4xl font-bold text-ink">30</p>
          <p className="text-sm text-ink-soft">important scenarios</p>
          <div className="mx-auto my-4 h-px w-24 bg-surface-deep" />
          <p className="text-5xl font-bold text-role-design">600</p>
          <p className="text-sm text-ink-soft">manual checks. Every month.</p>
        </div>
        <SobachkinSays pose="suspicious">
          I have four paws and zero interest in doing that. Let’s teach the
          computer to check it for us.
        </SobachkinSays>
        <div className="self-end">
          <Button size="lg" onClick={() => setPhase("builder")}>
            Build the test
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "code") {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <SobachkinSays pose="proud">
          Here’s roughly what you just created. Real test tools write it like
          this — you don’t need to understand every line.
        </SobachkinSays>
        <pre className="overflow-x-auto rounded-2xl bg-[#2A241C] p-5 font-mono text-sm leading-relaxed text-[#F3E6C8] shadow-card">
          {`test("Saturday booking works", async ({ page }) => {
  await page.goto("/booking");
  await selectDog("Lola");
  await selectDate("Saturday");
  await page.click("Book appointment");
  await expect(
    page.getByText("Booking confirmed")
  ).toBeVisible();
});`}
        </pre>
        <div className="self-end">
          <Button size="lg" onClick={() => setPhase("reveal")}>
            Continue
          </Button>
        </div>
      </div>
    );
  }

  // builder phase
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <SobachkinSays pose="neutral">
        Describe your manual check as steps the computer can follow. Add blocks
        in order, then run the test.
      </SobachkinSays>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Blocks</h3>
            {(["Navigate", "Select", "Action", "Check"] as const).map((cat) => (
              <div key={cat} className="mt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                  {cat}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {BLOCKS.filter(
                    (b) => b.category === cat && !blocks.includes(b.id)
                  ).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setBlocks((s) => [...s, b.id]);
                        setRunState(null);
                      }}
                      className={`rounded-lg border-2 bg-white px-3 py-1.5 text-xs font-medium hover:bg-surface ${CATEGORY_COLORS[cat]}`}
                    >
                      + {b.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">Your test</h3>
              {blocks.length > 0 && !runState?.running && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setBlocks([]);
                    setRunState(null);
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
            {blocks.length === 0 ? (
              <p className="mt-2 text-xs text-ink-soft">
                No steps yet. Where does every test start?
              </p>
            ) : (
              <div className="mt-2">
                <OrderedStepList
                  disabled={runState?.running}
                  numberClass="text-ink-soft"
                  rowClass="bg-white hover:bg-surface"
                  steps={blocks.map((id, i) => {
                    const b = BLOCKS.find((x) => x.id === id)!;
                    const st = runState?.stepStates[i];
                    return {
                      id,
                      label: b.label,
                      className: CATEGORY_COLORS[b.category],
                      status:
                        st === "pass" ? (
                          <span className="text-role-qa">✓</span>
                        ) : st === "fail" ? (
                          <span className="text-role-design">✗</span>
                        ) : st === "running" ? (
                          <span className="inline-block animate-pulse text-role-automation">
                            ●
                          </span>
                        ) : null,
                    };
                  })}
                  onReorder={(from, to) => {
                    setBlocks((s) => {
                      const next = [...s];
                      const [moved] = next.splice(from, 1);
                      next.splice(to, 0, moved);
                      return next;
                    });
                    setRunState(null);
                  }}
                  onRemove={(i) => {
                    setBlocks((s) => s.filter((_, j) => j !== i));
                    setRunState(null);
                  }}
                />
                <p className="mt-2 text-[11px] text-ink-soft">
                  Order matters — drag a step or use ↑ ↓ to move it. ✕ removes
                  it.
                </p>
              </div>
            )}
            <div className="mt-4">
              <Button
                disabled={blocks.length === 0 || runState?.running}
                onClick={runTest}
              >
                {runState?.running ? "Running…" : "▶ Run automated test"}
              </Button>
            </div>
          </div>
        </div>

        <div>
          <p className="mb-2 text-center text-xs text-ink-soft">
            Test browser · watching your test work
          </p>
          <BookingApp
            device="mobile"
            design={improvedDesign}
            bugActive={false}
            value={runState?.liveValue ?? emptyBooking}
            confirmed={runState?.liveConfirmed ?? false}
            highlight={runState?.highlight ?? null}
            compact
          />
        </div>
      </div>

      <div aria-live="polite" className="flex flex-col gap-4">
        {runState?.finished && runState.passed && (
          <>
            <div className="mx-auto rounded-2xl border-2 border-role-qa/40 bg-white px-10 py-6 text-center shadow-pop">
              <p className="text-2xl font-bold tracking-wide text-role-qa">
                TEST PASSED 🎉
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                The computer just did your manual check in seconds.
              </p>
            </div>
            <div className="self-end">
              <Button size="lg" onClick={() => setPhase("code")}>
                What did I just build?
              </Button>
            </div>
          </>
        )}
        {runState?.finished && !runState.passed && (
          <SobachkinSays pose="thinking">
            The test failed — which is the test doing its job, just not on the
            product’s behalf yet. {runState.failReason} Adjust the steps and run
            it again.
          </SobachkinSays>
        )}
      </div>
    </div>
  );
}
