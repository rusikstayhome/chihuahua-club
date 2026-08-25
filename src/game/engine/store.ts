"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  CHAPTER_ORDER,
  ChapterId,
  DesignConfig,
  GameState,
  ProfessionId,
  QaScenario,
  initialGameState,
} from "./types";

type GameActions = {
  startGame: () => void;
  goToChapter: (chapter: ChapterId) => void;
  nextChapter: () => void;
  useHint: (key: string) => void;

  supportTakeAction: (
    actionId: string,
    effects: string[] | undefined
  ) => void;
  supportComplete: () => void;

  qaRecordScenario: (scenario: QaScenario) => void;
  qaMarkReproduced: () => void;
  qaSetReport: (patch: {
    steps?: string[];
    expected?: string | null;
    actual?: string | null;
  }) => void;
  qaCompleteReport: () => void;

  designChoose: (option: string, correct: boolean) => void;
  designConfigure: (patch: Partial<DesignConfig>) => void;
  designComplete: () => void;

  codingComplete: (challengeId: string) => void;

  automationManualDone: () => void;
  automationSetBlocks: (blocks: string[]) => void;
  automationTestPassed: () => void;

  reflect: (profession: ProfessionId, score: number) => void;
  /** null clears the answer again */
  reflectEnjoyed: (profession: ProfessionId, option: string | null) => void;
  finishGame: () => void;
  restart: () => void;
};

export type GameStore = GameState & GameActions;

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialGameState,

      startGame: () => set({ started: true, currentChapter: "support" }),

      goToChapter: (chapter) => set({ currentChapter: chapter }),

      nextChapter: () => {
        const current = get().currentChapter;
        const idx = CHAPTER_ORDER.indexOf(current);
        const next = CHAPTER_ORDER[Math.min(idx + 1, CHAPTER_ORDER.length - 1)];
        set({ currentChapter: next });
      },

      useHint: (key) =>
        set((s) => ({
          hintsUsed: { ...s.hintsUsed, [key]: (s.hintsUsed[key] ?? 0) + 1 },
        })),

      supportTakeAction: (actionId, effects) =>
        set((s) => ({
          support: {
            ...s.support,
            takenActions: s.support.takenActions.includes(actionId)
              ? s.support.takenActions
              : [...s.support.takenActions, actionId],
            discoveredDevice:
              s.support.discoveredDevice || !!effects?.includes("discoverDevice"),
            discoveredDate:
              s.support.discoveredDate || !!effects?.includes("discoverDate"),
            checkedAccount:
              s.support.checkedAccount || !!effects?.includes("checkAccount"),
          },
        })),

      supportComplete: () =>
        set((s) => ({ support: { ...s.support, completed: true } })),

      qaRecordScenario: (scenario) =>
        set((s) => ({
          qa: {
            ...s.qa,
            testedScenarios: [...s.qa.testedScenarios, scenario],
          },
        })),

      qaMarkReproduced: () =>
        set((s) => ({ qa: { ...s.qa, reproducedBug: true } })),

      qaSetReport: (patch) =>
        set((s) => ({
          qa: {
            ...s.qa,
            ...(patch.steps !== undefined ? { reportSteps: patch.steps } : {}),
            ...(patch.expected !== undefined
              ? { reportExpected: patch.expected }
              : {}),
            ...(patch.actual !== undefined
              ? { reportActual: patch.actual }
              : {}),
          },
        })),

      qaCompleteReport: () =>
        set((s) => ({ qa: { ...s.qa, bugReportCompleted: true } })),

      designChoose: (option, correct) =>
        set((s) => ({
          design: {
            ...s.design,
            comparisonChoice: option,
            comparisonSolved: s.design.comparisonSolved || correct,
          },
        })),

      designConfigure: (patch) =>
        set((s) => ({
          design: {
            ...s.design,
            configuration: { ...s.design.configuration, ...patch },
          },
        })),

      designComplete: () =>
        set((s) => ({ design: { ...s.design, completed: true } })),

      codingComplete: (challengeId) =>
        set((s) => ({
          coding: {
            completedChallenges: s.coding.completedChallenges.includes(
              challengeId
            )
              ? s.coding.completedChallenges
              : [...s.coding.completedChallenges, challengeId],
          },
        })),

      automationManualDone: () =>
        set((s) => ({ automation: { ...s.automation, manualTestDone: true } })),

      automationSetBlocks: (blocks) =>
        set((s) => ({ automation: { ...s.automation, blocks } })),

      automationTestPassed: () =>
        set((s) => ({ automation: { ...s.automation, testPassed: true } })),

      reflect: (profession, score) =>
        set((s) => ({ reflection: { ...s.reflection, [profession]: score } })),

      reflectEnjoyed: (profession, option) =>
        set((s) => {
          const next = { ...s.enjoyed };
          if (option === null) delete next[profession];
          else next[profession] = option;
          return { enjoyed: next };
        }),

      finishGame: () => set({ finished: true }),

      restart: () => set({ ...initialGameState }),
    }),
    {
      name: "sobachkin-first-day-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
