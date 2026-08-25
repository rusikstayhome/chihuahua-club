"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Sobachkin } from "@/components/sobachkin/Sobachkin";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import { professions } from "@/game/content/professions";
import { useGame } from "@/game/engine/store";
import { ProfessionId, ReflectionAnswers } from "@/game/engine/types";

type Dimension = {
  id: string;
  label: string;
  icon: string;
  colorClass: string;
  sources: ProfessionId[];
};

const DIMENSIONS: Dimension[] = [
  {
    id: "investigating",
    label: "Investigating",
    icon: "🔎",
    colorClass: "text-role-qa",
    sources: ["qa", "support"],
  },
  {
    id: "visual",
    label: "Visual thinking",
    icon: "🎨",
    colorClass: "text-role-design",
    sources: ["design", "coding"],
  },
  {
    id: "logic",
    label: "Logical problem-solving",
    icon: "🧩",
    colorClass: "text-role-coding",
    sources: ["coding", "automation"],
  },
  {
    id: "people",
    label: "Helping people",
    icon: "💬",
    colorClass: "text-role-support",
    sources: ["support", "design"],
  },
  {
    id: "building",
    label: "Building things",
    icon: "🛠",
    colorClass: "text-role-automation",
    sources: ["coding", "design"],
  },
];

const EXPLORE_NEXT: Record<ProfessionId, { title: string; blurb: string }> = {
  support: {
    title: "Technical Support",
    blurb:
      "You seemed to enjoy talking to the customer and getting to the bottom of what happened.",
  },
  qa: {
    title: "QA",
    blurb:
      "You seemed comfortable exploring different possibilities and looking for unexpected behavior.",
  },
  design: {
    title: "Product Design",
    blurb:
      "You spent time improving the interface and thinking about what users would notice first.",
  },
  coding: {
    title: "Software Development",
    blurb:
      "You seemed to like changing code and immediately seeing the product respond.",
  },
  automation: {
    title: "QA Automation",
    blurb:
      "You seemed to enjoy turning a repetitive check into something the computer does for you.",
  },
};

const FUTURE_MISSIONS = [
  "Try another QA mission",
  "Build your first interface",
  "Fix your first real bug",
  "Automate another workflow",
  "Handle a difficult support ticket",
];

function dimensionScore(d: Dimension, reflection: ReflectionAnswers): number {
  const scores = d.sources.map((s) => reflection[s] ?? 0);
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

function Paws({ count, max = 3 }: { count: number; max?: number }) {
  return (
    <span aria-label={`${count} of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} aria-hidden className={i < count ? "" : "opacity-25 grayscale"}>
          🐾
        </span>
      ))}
    </span>
  );
}

export function ReflectionChapter() {
  const router = useRouter();
  const { reflection, enjoyed, finishGame, restart } = useGame();
  const [confirmRestart, setConfirmRestart] = useState(false);

  const liked = (Object.entries(reflection) as [ProfessionId, number][])
    .filter(([, score]) => score >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // In chapter order, so the day reads back in the order it happened.
  const enjoyedMoments = (
    Object.keys(professions) as ProfessionId[]
  ).flatMap((id) => (enjoyed[id] ? [{ id, answer: enjoyed[id]! }] : []));

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 pb-10">
      <div className="text-center">
        <Sobachkin pose="happy" size={110} className="mx-auto" />
        <h1 className="mt-2 text-2xl font-bold text-ink">
          Your first digital workday
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          One customer problem. Five kinds of work. All done by you.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-card">
        <h2 className="font-bold text-ink">Sobachkin noticed a few things</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {DIMENSIONS.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-ink">
                <span aria-hidden>{d.icon}</span>
                <span className={`font-medium ${d.colorClass}`}>{d.label}</span>
              </span>
              <Paws count={dimensionScore(d, reflection)} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-soft">
          This is a mirror, not a verdict — based only on what you said felt
          interesting today.
        </p>
      </div>

      {enjoyedMoments.length > 0 && (
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-ink">The bits you enjoyed most</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {enjoyedMoments.map(({ id, answer }) => (
              <li key={id} className="flex flex-col gap-0.5">
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wide ${professions[id].accentClass}`}
                >
                  {professions[id].name}
                </span>
                <span className="text-sm text-ink">“{answer}”</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-soft">
            Your own words, from the end of each chapter.
          </p>
        </div>
      )}

      {liked.length > 0 && (
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="font-bold text-ink">You may want to explore next</h2>
          <ul className="mt-4 flex flex-col gap-4">
            {liked.map(([id]) => (
              <li key={id}>
                <p className="font-semibold text-ink">
                  {EXPLORE_NEXT[id].title}
                  <span className="ml-2 text-xs font-normal text-ink-soft">
                    might be worth exploring further
                  </span>
                </p>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {EXPLORE_NEXT[id].blurb}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl bg-surface p-6">
        <h2 className="font-bold text-ink">Coming soon at Chihuahua Club</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {FUTURE_MISSIONS.map((m) => (
            <li
              key={m}
              className="flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2.5 text-sm text-ink-soft"
            >
              <span aria-hidden>🔒</span> {m}
            </li>
          ))}
        </ul>
      </div>

      <SobachkinSays pose="sleeping">
        A whole workday in one day. I need a nap. Come back any time — the
        second day is always easier.
      </SobachkinSays>

      <div className="flex items-center justify-between">
        {!confirmRestart ? (
          <Button variant="ghost" onClick={() => setConfirmRestart(true)}>
            Restart first day
          </Button>
        ) : (
          <span className="flex items-center gap-2 text-sm text-ink-soft">
            Erase all progress?
            <Button variant="secondary" size="sm" onClick={restart}>
              Yes, restart
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmRestart(false)}>
              Keep it
            </Button>
          </span>
        )}
        <Button
          size="lg"
          onClick={() => {
            finishGame();
            router.push("/");
          }}
        >
          Finish the day
        </Button>
      </div>
    </div>
  );
}
