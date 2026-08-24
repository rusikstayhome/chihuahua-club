"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ProfessionReveal } from "@/components/game/ProfessionReveal";
import { SobachkinSays } from "@/components/game/SpeechBubble";
import { supportMission, SupportAction } from "@/game/content/support";
import { useGame } from "@/game/engine/store";

type ChatEntry = {
  speaker: "anna" | "player" | "system" | "sobachkin";
  text: string;
};

function ChatLine({ entry }: { entry: ChatEntry }) {
  if (entry.speaker === "system") {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-dashed border-surface-deep bg-surface px-3 py-2 text-center font-mono text-xs text-ink-soft">
        {entry.text}
      </div>
    );
  }
  if (entry.speaker === "sobachkin") {
    return (
      <p className="text-center text-xs italic text-ink-soft">
        🐾 Sobachkin (quietly): {entry.text}
      </p>
    );
  }
  const isPlayer = entry.speaker === "player";
  return (
    <div className={`flex ${isPlayer ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-card ${
          isPlayer
            ? "rounded-br-sm bg-role-support text-white"
            : "rounded-bl-sm bg-white text-ink"
        }`}
      >
        {!isPlayer && (
          <p className="mb-0.5 text-[11px] font-semibold text-role-support">Anna</p>
        )}
        {entry.text}
      </div>
    </div>
  );
}

export function SupportChapter() {
  const { support, supportTakeAction, supportComplete, nextChapter } = useGame();
  const [phase, setPhase] = useState<"inbox" | "summary" | "reveal">(
    support.completed ? "summary" : "inbox"
  );

  // Rebuild the chat log from taken actions so reloads keep the conversation.
  const log = useMemo<ChatEntry[]>(() => {
    const entries: ChatEntry[] = [
      { speaker: "anna", text: supportMission.customerMessage },
    ];
    for (const id of support.takenActions) {
      const action = supportMission.actions.find((a) => a.id === id);
      if (!action) continue;
      entries.push({ speaker: "player", text: action.label });
      entries.push({ speaker: action.speaker, text: action.response });
      if (action.sobachkin) {
        entries.push({ speaker: "sobachkin", text: action.sobachkin });
      }
    }
    return entries;
  }, [support.takenActions]);

  const facts = useMemo(
    () =>
      support.takenActions
        .map((id) => supportMission.actions.find((a) => a.id === id))
        .filter((a): a is SupportAction => !!a?.facts)
        .flatMap((a) => a.facts!),
    [support.takenActions]
  );

  const remaining = supportMission.actions.filter(
    (a) => !support.takenActions.includes(a.id)
  );
  const readyToSummarize =
    support.discoveredDevice && support.discoveredDate && support.checkedAccount;

  if (phase === "reveal") {
    return <ProfessionReveal professionId="support" onContinue={nextChapter} />;
  }

  if (phase === "summary") {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <SobachkinSays pose="proud">{supportMission.successSobachkin}</SobachkinSays>
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold text-ink">Problem statement</h2>
          <dl className="mt-4 divide-y divide-surface">
            {supportMission.successSummary.map((row) => (
              <div key={row.label} className="flex gap-4 py-2 text-sm">
                <dt className="w-32 shrink-0 font-semibold text-ink-soft">
                  {row.label}
                </dt>
                <dd className="text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="self-end">
          <Button
            size="lg"
            onClick={() => {
              supportComplete();
              setPhase("reveal");
            }}
          >
            Send to the team
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1fr_16rem]">
      <div className="flex flex-col gap-4">
        <SobachkinSays pose="suspicious">
          {supportMission.sobachkinIntro}
        </SobachkinSays>

        <div className="rounded-2xl bg-cream p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2 border-b border-surface-deep pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-role-support text-sm font-bold text-white">
              A
            </span>
            <div>
              <p className="text-sm font-bold text-ink">Anna</p>
              <p className="text-[11px] text-role-qa">● Online · Booking issue</p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            {log.map((entry, i) => (
              <ChatLine key={i} entry={entry} />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            What do you do?
          </p>
          <div className="flex flex-wrap gap-2">
            {remaining.map((a) => (
              <Button
                key={a.id}
                variant="secondary"
                size="sm"
                onClick={() => supportTakeAction(a.id, a.effects)}
              >
                {a.label}
              </Button>
            ))}
          </div>
        </div>

        {readyToSummarize && (
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-role-support/30 bg-white p-4 shadow-card">
            <p className="text-sm text-ink">
              You have the device, the date, and the account details. That’s a
              reproducible problem.
            </p>
            <div className="self-end">
              <Button onClick={() => setPhase("summary")}>
                Put the facts together
              </Button>
            </div>
          </div>
        )}
      </div>

      <aside className="h-fit rounded-2xl bg-white p-4 shadow-card">
        <h3 className="text-sm font-bold text-ink">What we know</h3>
        {facts.length === 0 ? (
          <p className="mt-2 text-xs text-ink-soft">
            Nothing yet. Ask Anna some questions.
          </p>
        ) : (
          <dl className="mt-2 flex flex-col gap-2">
            {facts.map((f, i) => (
              <div key={i} className="rounded-lg bg-surface px-3 py-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                  {f.label}
                </dt>
                <dd className="text-xs text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="mt-3 text-[11px] text-ink-soft">
          Goal: collect enough facts to describe the problem so someone else
          could reproduce it.
        </p>
      </aside>
    </div>
  );
}
