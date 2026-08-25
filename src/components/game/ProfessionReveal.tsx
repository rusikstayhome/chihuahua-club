"use client";

import { Button } from "@/components/ui/Button";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import { professions } from "@/game/content/professions";
import { useGame } from "@/game/engine/store";
import { ProfessionId } from "@/game/engine/types";

const feelings: { label: string; score: number }[] = [
  { label: "Loved it", score: 3 },
  { label: "Interesting", score: 2 },
  { label: "Neutral", score: 1 },
  { label: "Not for me", score: 0 },
];

/**
 * Shown only AFTER a chapter's task is done: names the profession the player
 * just tried, explains it in one breath, and collects a lightweight reflection.
 */
export function ProfessionReveal({
  professionId,
  onContinue,
}: {
  professionId: ProfessionId;
  onContinue: () => void;
}) {
  const p = professions[professionId];
  const reflect = useGame((s) => s.reflect);
  const reflectEnjoyed = useGame((s) => s.reflectEnjoyed);
  const savedScore = useGame((s) => s.reflection[professionId]);
  // Kept in the store, not in local state: it shows up again in the end-of-day
  // summary, and it survives a reload.
  const enjoyed = useGame((s) => s.enjoyed[professionId]) ?? null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="rounded-2xl bg-white p-6 shadow-card">
        <p className="text-sm text-ink-soft">You just tried</p>
        <h2 className={`mt-1 text-2xl font-bold ${p.accentClass}`}>{p.name}</h2>
        <p className="mt-3 leading-relaxed text-ink">{p.explanation}</p>
        {p.extra && <p className="mt-2 leading-relaxed text-ink">{p.extra}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {p.skills.map((skill) => (
            <span
              key={skill}
              className={`rounded-full px-3 py-1 text-xs font-medium text-white ${p.chipClass}`}
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-card">
        <h3 className="font-semibold text-ink">How did that feel?</h3>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="How did that feel?">
          {feelings.map((f) => (
            <Button
              key={f.label}
              variant={savedScore === f.score ? "primary" : "secondary"}
              onClick={() => reflect(professionId, f.score)}
            >
              {f.label}
            </Button>
          ))}
        </div>

        {savedScore !== undefined && savedScore >= 2 && (
          <div className="mt-5">
            <h3 className="font-semibold text-ink">What did you enjoy most?</h3>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="What did you enjoy most?">
              {p.enjoyOptions.map((o) => (
                <Button
                  key={o}
                  variant={enjoyed === o ? "primary" : "secondary"}
                  size="sm"
                  title={enjoyed === o ? "Click again to unselect" : undefined}
                  onClick={() => reflectEnjoyed(professionId, enjoyed === o ? null : o)}
                >
                  {o}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {savedScore !== undefined && (
        <div className="flex flex-col gap-4">
          <SobachkinSays pose="happy">Noted. Onward.</SobachkinSays>
          <div className="self-end">
            <Button size="lg" onClick={onContinue}>
              Continue
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
