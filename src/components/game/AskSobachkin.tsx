"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sobachkin } from "@/components/sobachkin/Sobachkin";
import { hintPacks } from "@/game/content/hints";
import { sobachkinTitle } from "@/game/content/sobachkin";
import { useGame } from "@/game/engine/store";
import { ChapterId } from "@/game/engine/types";

type Answer = { kind: string; text: string };

/**
 * Persistent "Ask Sobachkin" control. Deterministic help only:
 * restate, progressive hints, current objective, or the full solution.
 * Using hints is normal — nothing is ever penalized.
 */
export function AskSobachkin({ chapter }: { chapter: ChapterId }) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const hintsUsed = useGame((s) => s.hintsUsed);
  const useHint = useGame((s) => s.useHint);

  if (chapter === "intro") return null;
  const pack = hintPacks[chapter];
  const hintKey = `hint:${chapter}`;
  const hintCount = hintsUsed[hintKey] ?? 0;

  function ask(kind: "confused" | "hint" | "objective" | "solution") {
    if (kind === "hint") {
      const idx = Math.min(hintCount, pack.hints.length - 1);
      useHint(hintKey);
      setAnswer({ kind: `Hint ${idx + 1}`, text: pack.hints[idx] });
    } else if (kind === "confused") {
      setAnswer({ kind: "It’s okay", text: pack.reassure });
    } else if (kind === "objective") {
      setAnswer({ kind: "Right now", text: pack.objective });
    } else {
      setAnswer({ kind: "The solution", text: pack.solution });
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setAnswer(null);
        }}
        aria-expanded={open}
        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 shadow-pop transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-caramel"
      >
        <span className="rounded-full bg-surface p-0.5">
          <Sobachkin pose={open ? "happy" : "neutral"} size={36} />
        </span>
        <span className="text-sm font-semibold text-ink">Ask Sobachkin</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Ask Sobachkin"
          className="fixed bottom-20 left-4 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-2xl bg-white p-4 shadow-pop"
        >
          <div className="mb-3 flex items-center gap-2">
            <Sobachkin pose="thinking" size={40} />
            <div>
              <p className="text-sm font-bold text-ink">Sobachkin</p>
              <p className="text-[11px] text-ink-soft">{sobachkinTitle(chapter)}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="ml-auto rounded-md px-2 py-1 text-ink-soft hover:bg-surface"
            >
              ✕
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <Button variant="secondary" size="sm" onClick={() => ask("confused")}>
              I don’t understand
            </Button>
            <Button variant="secondary" size="sm" onClick={() => ask("hint")}>
              Give me a hint
            </Button>
            <Button variant="secondary" size="sm" onClick={() => ask("objective")}>
              What am I doing right now?
            </Button>
            <Button variant="ghost" size="sm" onClick={() => ask("solution")}>
              Show me the solution
            </Button>
          </div>

          {answer && (
            <div className="mt-3 rounded-xl bg-surface p-3" aria-live="polite">
              <p className="text-xs font-semibold uppercase tracking-wide text-caramel">
                {answer.kind}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink">{answer.text}</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
