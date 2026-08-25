import { ChapterId } from "@/game/engine/types";

export type HintPack = {
  /** answer to "What am I doing right now?" */
  objective: string;
  /** answer to "I don't understand" */
  reassure: string;
  /** progressive hints */
  hints: string[];
  /** answer to "Show me the solution" */
  solution: string;
};

export const hintPacks: Record<Exclude<ChapterId, "intro">, HintPack> = {
  support: {
    objective:
      "You’re talking to Anna, a customer whose booking button does nothing. Your job is to collect the facts that would let someone reproduce her problem.",
    reassure:
      "There’s no wrong move here. Pick any question from the list and see what you learn. Some questions teach you more than others — that’s the whole game.",
    hints: [
      "Try doing exactly what a detective would do: ask about the details of what happened.",
      "Three things usually matter: what she did, what she did it on, and when.",
      "Ask about her device and the date she selected, and take a peek at her account.",
    ],
    solution:
      "Ask what device she is using (iPhone), ask what date she selected (Saturday, Sep 5), and check her account. With those three facts you can describe the problem precisely — that’s what unlocks the summary.",
  },
  qa: {
    objective:
      "You’re trying to reproduce Anna’s problem yourself in our booking app. Everything she told you is in the ticket next to the app — change things until you see the bug with your own eyes.",
    reassure:
      "Reproducing a bug just means making it happen on purpose. Fill in the booking form in different ways and press “Book appointment”. Nothing can break for real — this is a sandbox, and any choice can be tapped again to undo it.",
    hints: [
      "Start by copying what Anna did — her ticket is right there next to the app.",
      "The ticket says which device she used and which date she picked.",
      "Try Saturday in mobile view.",
    ],
    solution:
      "Switch to Mobile view, select Lola, a service, a Saturday (like Sep 5), any time, and press “Book appointment”. Nothing will happen — that’s Anna’s bug. On desktop, or on any other day, booking works.",
  },
  design: {
    objective:
      "Booking works (mostly), but the screen is confusing. You’re improving it so the main action — booking — is easy to notice and the dates are easy to read.",
    reassure:
      "You don’t need design experience. Just ask yourself: “If I glance at this screen for one second, do I know what to do next?” Then adjust the controls until the answer is yes.",
    hints: [
      "The most important action on this screen is booking. Does the button look important?",
      "Compare an available date and an unavailable one. Can you tell them apart at a glance?",
      "Make the Book button primary and not small, make date states different, and calm down the secondary button.",
    ],
    solution:
      "Set the Book button style to Primary and size to Medium or Large, make available and unavailable dates look different, and make the secondary action less prominent. Then press “Check my design”.",
  },
  coding: {
    objective:
      "You’re making small changes to real code and running it to see the product change instantly. Only the code in the editor matters — nothing else can break.",
    reassure:
      "You only need to change the exact thing the task mentions — usually a few characters. Then press Run and watch the preview. If it goes wrong, press Reset and try again.",
    hints: [
      "Read the task above the editor — it tells you exactly what should change.",
      "Only edit the part the task mentions. Everything else can stay as it is.",
      "Level 1: change the text between <Button> and </Button>. Level 2: change small to large. Level 3: change false to true.",
    ],
    solution:
      "Level 1: make the button text “Book appointment”. Level 2: change size=\"small\" to size=\"large\". Level 3: change const isAvailable = false to true so the button becomes clickable. Press Run after each change.",
  },
  automation: {
    objective:
      "You’re building a test the computer can run by itself: the same Saturday booking check you just did by hand, as a sequence of steps.",
    reassure:
      "You’re just describing what you did manually, step by step, using blocks: open the page, choose things, click the button, check the result. The computer will follow your list.",
    hints: [
      "The test should follow the same order you used when testing by hand.",
      "Start by opening the booking page. End by checking what should be true.",
      "Open booking page → Select Lola → Select Saturday → Click Book appointment → Expect confirmation.",
    ],
    solution:
      "Build this sequence: Open booking page, Select Lola, (optionally Select Grooming), Select Saturday, Click “Book appointment”, Expect confirmation appears. Then press “Run automated test”.",
  },
  resolution: {
    objective:
      "The bug is fixed and the test is green. Time to tell Anna the good news.",
    reassure: "Nothing to solve here — enjoy the moment. Press Continue.",
    hints: ["Press Continue. Lola is waiting."],
    solution: "Just continue — the hard work is done.",
  },
  reflection: {
    objective:
      "Your workday is over. This screen is about you: which parts of the day felt interesting?",
    reassure:
      "There are no wrong answers and no score. This is a mirror, not an exam.",
    hints: ["Answer honestly. Sobachkin can smell a polite lie."],
    solution: "There is no solution. That’s the point.",
  },
};
