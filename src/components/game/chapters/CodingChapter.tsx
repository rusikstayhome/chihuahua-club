"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ProfessionReveal } from "@/components/game/ProfessionReveal";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import { useGame } from "@/game/engine/store";

type ParsedButton = {
  label: string | null;
  size: "small" | "large" | string | null;
  available: boolean | null;
  parseError: boolean;
};

/** Tolerant, deterministic parsing — no code execution, ever. */
function parseCode(code: string): ParsedButton {
  const result: ParsedButton = {
    label: null,
    size: null,
    available: null,
    parseError: false,
  };

  const availMatch = code.match(
    /const\s+isAvailable\s*=\s*(true|false)\s*;?/
  );
  if (availMatch) result.available = availMatch[1] === "true";
  else if (/isAvailable/.test(code)) result.parseError = true;

  const sizeMatch = code.match(/size\s*=\s*["']([a-zA-Z]+)["']/);
  if (sizeMatch) result.size = sizeMatch[1].toLowerCase();

  const bodyMatch = code.match(/<Button[^>]*>([\s\S]*?)<\/Button>/);
  if (!bodyMatch) {
    result.parseError = true;
    return result;
  }
  const body = bodyMatch[1].trim();
  const conditional = body.match(
    /\{\s*isAvailable\s*\?\s*["']([^"']*)["']\s*:\s*["']([^"']*)["']\s*\}/
  );
  if (conditional) {
    result.label =
      result.available === null
        ? conditional[2]
        : result.available
          ? conditional[1]
          : conditional[2];
  } else {
    result.label = body.replace(/\s+/g, " ").trim();
  }
  return result;
}

type Level = {
  id: string;
  title: string;
  task: string;
  initialCode: string;
  validate: (p: ParsedButton) => { ok: boolean; message: string };
  successNote: string;
  concept?: { term: string; text: string };
};

const LEVELS: Level[] = [
  {
    id: "text",
    title: "Level 1 · Change the text",
    task: "The button label is too vague. Change the button text to “Book appointment”.",
    initialCode: `<Button>\n  Book\n</Button>`,
    validate: (p) =>
      p.label?.toLowerCase() === "book appointment"
        ? { ok: true, message: "" }
        : {
            ok: false,
            message:
              "Run worked, but the label isn’t “Book appointment” yet. Edit the text between <Button> and </Button>.",
          },
    successNote: "You changed the product by changing code.",
  },
  {
    id: "prop",
    title: "Level 2 · Change a property",
    task: "The button is too small. Change small to large.",
    initialCode: `<Button size="small">\n  Book appointment\n</Button>`,
    validate: (p) =>
      p.size === "large" && p.label?.toLowerCase() === "book appointment"
        ? { ok: true, message: "" }
        : p.size === "large"
          ? {
              ok: false,
              message: "The size is right, but keep the label “Book appointment”.",
            }
          : {
              ok: false,
              message: "Still small. Find size=\"small\" and make it large.",
            },
    successNote: "Twice as tappable. Zero design meetings.",
    concept: {
      term: "Property",
      text: "size is a property. It changes how this component behaves or looks.",
    },
  },
  {
    id: "logic",
    title: "Level 3 · A tiny bit of logic",
    task: "The button says “Unavailable” and can’t be clicked. Change false to true to make booking available.",
    initialCode: `const isAvailable = false;\n\n<Button size="large" disabled={!isAvailable}>\n  {isAvailable ? "Book appointment" : "Unavailable"}\n</Button>`,
    validate: (p) =>
      p.available === true
        ? { ok: true, message: "" }
        : {
            ok: false,
            message:
              "isAvailable is still false, so the button stays unavailable. Change it to true and Run again.",
          },
    successNote:
      "One word of logic changed what the whole button does. That’s programming.",
  },
];

function Preview({ parsed }: { parsed: ParsedButton }) {
  const disabled = parsed.available === false;
  const [clicked, setClicked] = useState(false);
  const large = parsed.size === "large";
  return (
    <div className="rounded-2xl border border-[#E3E0D6] bg-white p-4">
      <p className="mb-2 text-[11px] font-semibold text-[#8a948c]">
        Preview · Book Grooming
      </p>
      <div className="rounded-xl bg-[#FDFCF9] p-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setClicked(true)}
          className={`rounded-xl font-semibold transition-colors ${
            large ? "w-full px-6 py-3.5 text-base" : "px-3 py-1.5 text-xs"
          } ${
            disabled
              ? "cursor-not-allowed bg-[#E4E7E2] text-[#9aa39c]"
              : "bg-[#4C9A5F] text-white hover:bg-[#3F8450]"
          }`}
        >
          {parsed.label ?? "…"}
        </button>
        {clicked && !disabled && (
          <p className="mt-2 text-xs text-[#4C9A5F]">Booking confirmed ✓</p>
        )}
      </div>
    </div>
  );
}

export function CodingChapter() {
  const { coding, codingComplete, nextChapter } = useGame();
  const [levelIdx, setLevelIdx] = useState(
    Math.min(coding.completedChallenges.length, LEVELS.length - 1)
  );
  const [phase, setPhase] = useState<"play" | "reveal">(
    coding.completedChallenges.length >= LEVELS.length ? "reveal" : "play"
  );
  const level = LEVELS[levelIdx];
  const [code, setCode] = useState(level.initialCode);
  const [parsed, setParsed] = useState<ParsedButton>(() =>
    parseCode(level.initialCode)
  );
  const [message, setMessage] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  function loadLevel(idx: number) {
    setLevelIdx(idx);
    setCode(LEVELS[idx].initialCode);
    setParsed(parseCode(LEVELS[idx].initialCode));
    setMessage(null);
    setSolved(false);
  }

  function run() {
    const p = parseCode(code);
    setParsed(p);
    if (p.parseError || p.label === null) {
      setMessage(
        "Hm — I can’t quite read that code anymore. Press Reset and change only the part the task mentions."
      );
      return;
    }
    const v = level.validate(p);
    if (v.ok) {
      setMessage(null);
      setSolved(true);
      codingComplete(level.id);
    } else {
      setMessage(v.message);
    }
  }

  if (phase === "reveal") {
    return <ProfessionReveal professionId="coding" onContinue={nextChapter} />;
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      {levelIdx === 0 && !solved && (
        <SobachkinSays pose="neutral">
          The new design looks better. Unfortunately, screenshots don’t update
          the real product by themselves. Time to change the code — I’ll keep
          you safe.
        </SobachkinSays>
      )}

      <div className="rounded-2xl bg-white p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-ink">{level.title}</h2>
          <span className="text-xs text-ink-soft">
            {levelIdx + 1} of {LEVELS.length}
          </span>
        </div>
        <p className="mt-1 text-sm text-ink">{level.task}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs text-ink-soft">Button.tsx</p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => loadLevel(levelIdx)}>
                Reset
              </Button>
              <Button size="sm" onClick={run}>
                ▶ Run
              </Button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={Math.max(6, level.initialCode.split("\n").length + 1)}
            spellCheck={false}
            aria-label="Code editor"
            className="w-full resize-none rounded-xl bg-[#2A241C] p-4 font-mono text-sm leading-relaxed text-[#F3E6C8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-caramel"
          />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs text-ink-soft">
            The preview updates when you press Run.
          </p>
          <Preview key={code + String(solved)} parsed={parsed} />
        </div>
      </div>

      <div aria-live="polite" className="flex flex-col gap-4">
        {message && <SobachkinSays pose="thinking">{message}</SobachkinSays>}
        {solved && (
          <>
            <SobachkinSays pose="proud">{level.successNote}</SobachkinSays>
            {level.concept && (
              <div className="rounded-2xl border-l-4 border-role-coding bg-white p-5 shadow-card">
                <p className="font-bold text-ink">{level.concept.term}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  {level.concept.text}
                </p>
              </div>
            )}
            <div className="self-end">
              {levelIdx < LEVELS.length - 1 ? (
                <Button size="lg" onClick={() => loadLevel(levelIdx + 1)}>
                  Next level
                </Button>
              ) : (
                <Button size="lg" onClick={() => setPhase("reveal")}>
                  Continue
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
