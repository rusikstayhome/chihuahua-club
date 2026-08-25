export type ChapterId =
  | "intro"
  | "support"
  | "qa"
  | "design"
  | "coding"
  | "automation"
  | "resolution"
  | "reflection";

export const CHAPTER_ORDER: ChapterId[] = [
  "intro",
  "support",
  "qa",
  "design",
  "coding",
  "automation",
  "resolution",
  "reflection",
];

/** Professions the player reflects on (0 = not for me … 3 = loved it). */
export type ProfessionId = "support" | "qa" | "design" | "coding" | "automation";

export type SupportState = {
  /** ids of actions the player has taken in the inbox */
  takenActions: string[];
  discoveredDevice: boolean;
  discoveredDate: boolean;
  checkedAccount: boolean;
  /** problem statement assembled and confirmed */
  completed: boolean;
};

export type QaScenario = {
  device: "desktop" | "mobile";
  day: "weekday" | "saturday" | "sunday" | "none";
  complete: boolean; // all fields were filled before pressing Book
  outcome: "confirmed" | "blocked" | "nothing";
};

export type QaState = {
  testedScenarios: QaScenario[];
  reproducedBug: boolean;
  reportSteps: string[];
  reportExpected: string | null;
  reportActual: string | null;
  bugReportCompleted: boolean;
};

export type DesignConfig = {
  buttonSize: "small" | "medium" | "large";
  buttonVariant: "text" | "secondary" | "primary";
  buttonPosition: "top" | "bottom";
  distinguishDateStates: boolean;
  secondaryProminent: boolean;
};

export type DesignState = {
  comparisonChoice: string | null;
  comparisonSolved: boolean;
  configuration: DesignConfig;
  completed: boolean;
};

export type CodingState = {
  /** ids of completed challenges: "text" | "prop" | "logic" */
  completedChallenges: string[];
};

export type AutomationState = {
  manualTestDone: boolean;
  blocks: string[];
  testPassed: boolean;
};

export type ReflectionAnswers = Partial<Record<ProfessionId, number>>;

/** the "What did you enjoy most?" answer the player picked, per profession */
export type EnjoyedAnswers = Partial<Record<ProfessionId, string>>;

export type GameState = {
  started: boolean;
  currentChapter: ChapterId;
  hintsUsed: Record<string, number>;
  support: SupportState;
  qa: QaState;
  design: DesignState;
  coding: CodingState;
  automation: AutomationState;
  reflection: ReflectionAnswers;
  enjoyed: EnjoyedAnswers;
  finished: boolean;
};

export const initialDesignConfig: DesignConfig = {
  buttonSize: "small",
  buttonVariant: "secondary",
  buttonPosition: "top",
  distinguishDateStates: false,
  secondaryProminent: true,
};

export const initialGameState: GameState = {
  started: false,
  currentChapter: "intro",
  hintsUsed: {},
  support: {
    takenActions: [],
    discoveredDevice: false,
    discoveredDate: false,
    checkedAccount: false,
    completed: false,
  },
  qa: {
    testedScenarios: [],
    reproducedBug: false,
    reportSteps: [],
    reportExpected: null,
    reportActual: null,
    bugReportCompleted: false,
  },
  design: {
    comparisonChoice: null,
    comparisonSolved: false,
    configuration: initialDesignConfig,
    completed: false,
  },
  coding: {
    completedChallenges: [],
  },
  automation: {
    manualTestDone: false,
    blocks: [],
    testPassed: false,
  },
  reflection: {},
  enjoyed: {},
  finished: false,
};
