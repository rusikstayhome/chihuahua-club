"use client";

import { Button } from "@/components/ui/Button";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import { useGame } from "@/game/engine/store";

export function ResolutionChapter() {
  const nextChapter = useGame((s) => s.nextChapter);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <div className="flex justify-start">
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-card">
          <p className="mb-0.5 text-[11px] font-semibold text-role-support">Anna</p>
          <p className="text-[15px] leading-relaxed text-ink">
            It works now! Lola is booked for Saturday 🐶 Thank you!
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-card">
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-3xl"
          >
            🐶
          </span>
          <div className="flex-1">
            <p className="font-bold text-ink">Lola</p>
            <p className="text-sm text-ink-soft">
              Full Grooming · Saturday, September 5 · 11:00 AM
            </p>
          </div>
          <span className="rounded-full bg-role-qa px-3 py-1 text-xs font-semibold text-white">
            Confirmed ✓
          </span>
        </div>
      </div>

      <SobachkinSays pose="proud" title="Chief Bark Officer">
        One customer problem. Five different kinds of work. Great teamwork —
        even if the team was mostly you and a chihuahua.
      </SobachkinSays>

      <div className="self-end">
        <Button size="lg" onClick={nextChapter}>
          Wrap up the day
        </Button>
      </div>
    </div>
  );
}
