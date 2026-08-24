"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { AskSobachkin } from "@/components/game/AskSobachkin";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import { SupportChapter } from "@/components/game/chapters/SupportChapter";
import { QaChapter } from "@/components/game/chapters/QaChapter";
import { DesignChapter } from "@/components/game/chapters/DesignChapter";
import { CodingChapter } from "@/components/game/chapters/CodingChapter";
import { AutomationChapter } from "@/components/game/chapters/AutomationChapter";
import { ResolutionChapter } from "@/components/game/chapters/ResolutionChapter";
import { ReflectionChapter } from "@/components/game/chapters/ReflectionChapter";
import { useGame } from "@/game/engine/store";
import { ChapterId } from "@/game/engine/types";

const ROLE_CHAPTERS: { id: ChapterId; short: string; colorClass: string }[] = [
  { id: "support", short: "Support", colorClass: "bg-role-support" },
  { id: "qa", short: "QA", colorClass: "bg-role-qa" },
  { id: "design", short: "Design", colorClass: "bg-role-design" },
  { id: "coding", short: "Code", colorClass: "bg-role-coding" },
  { id: "automation", short: "Automation", colorClass: "bg-role-automation" },
];

function StoryIntro({ onStart }: { onStart: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 pt-6">
      <h1 className="text-center text-2xl font-bold text-ink">
        Your first day at Chihuahua Club
      </h1>
      <SobachkinSays pose="neutral" title="Senior Product Chihuahua">
        <p>We have a problem.</p>
        <p className="mt-2">
          A customer can’t book a grooming appointment for her Chihuahua, Lola.
          Nobody knows why yet.
        </p>
        <p className="mt-2">
          You don’t need any experience — we’ll figure it out together, one step
          at a time. Let’s start where every mystery starts: with the person it
          happened to.
        </p>
      </SobachkinSays>
      <div className="self-center">
        <Button size="lg" onClick={onStart}>
          Head to the support desk
        </Button>
      </div>
    </div>
  );
}

export function GameShell() {
  const { currentChapter, started, startGame } = useGame();
  // Avoid hydration mismatch: the persisted store only exists client-side.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <p className="text-sm text-ink-soft">Opening the office…</p>
      </div>
    );
  }

  const roleIndex = ROLE_CHAPTERS.findIndex((c) => c.id === currentChapter);
  const chapterLabel =
    roleIndex >= 0
      ? `Chapter ${roleIndex + 1} of ${ROLE_CHAPTERS.length}`
      : currentChapter === "intro"
        ? "Morning"
        : "End of day";

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 border-b border-surface-deep/60 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-tight text-ink"
          >
            <span aria-hidden>🐾</span> Chihuahua Club
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-ink-soft sm:inline">Day 1</span>
            <div
              className="flex items-center gap-1.5"
              role="img"
              aria-label={`Progress: ${chapterLabel}`}
            >
              {ROLE_CHAPTERS.map((c, i) => {
                const isCurrent = c.id === currentChapter;
                const isDone = roleIndex === -1 ? currentChapter !== "intro" : i < roleIndex;
                return (
                  <span
                    key={c.id}
                    title={isDone || isCurrent ? c.short : undefined}
                    className={`h-2 rounded-full transition-all ${
                      isCurrent
                        ? `w-6 ${c.colorClass}`
                        : isDone
                          ? `w-2 ${c.colorClass} opacity-60`
                          : "w-2 bg-surface-deep"
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-xs font-medium text-ink-soft">{chapterLabel}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 pb-28">
        {!started || currentChapter === "intro" ? (
          <StoryIntro onStart={startGame} />
        ) : currentChapter === "support" ? (
          <SupportChapter />
        ) : currentChapter === "qa" ? (
          <QaChapter />
        ) : currentChapter === "design" ? (
          <DesignChapter />
        ) : currentChapter === "coding" ? (
          <CodingChapter />
        ) : currentChapter === "automation" ? (
          <AutomationChapter />
        ) : currentChapter === "resolution" ? (
          <ResolutionChapter />
        ) : (
          <ReflectionChapter />
        )}
      </main>

      {started && currentChapter !== "intro" && (
        <AskSobachkin chapter={currentChapter} />
      )}
    </div>
  );
}
