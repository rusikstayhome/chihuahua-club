export type SupportAction = {
  id: string;
  label: string;
  /** what the customer (or the system) replies */
  response: string;
  speaker: "anna" | "system";
  /** facts revealed in the evidence panel */
  facts?: { label: string; value: string }[];
  effects?: ("discoverDevice" | "discoverDate" | "checkAccount")[];
  /** Sobachkin's aside after an unhelpful action */
  sobachkin?: string;
  useful: boolean;
};

export const supportMission = {
  id: "support-booking-issue",
  customerName: "Anna",
  customerMessage:
    "Hi! I’m trying to book Lola for grooming this Saturday. I fill everything in and press “Book appointment”, but nothing happens. Can you help?",
  sobachkinIntro:
    "First rule of mysterious problems: find out what actually happened.",
  objective:
    "Gather enough information to describe Anna’s problem so someone else could reproduce it.",
  actions: [
    {
      id: "ask-screenshot",
      label: "Ask for a screenshot",
      speaker: "anna",
      response:
        "Sure, one second… here. It’s the booking screen. Everything is filled in, and the green button just sits there.",
      facts: [{ label: "Screen", value: "Booking form, all fields filled" }],
      useful: true,
    },
    {
      id: "ask-device",
      label: "Ask what device she is using",
      speaker: "anna",
      response: "I’m using my iPhone.",
      facts: [
        { label: "Device", value: "iPhone" },
        { label: "Browser", value: "Safari" },
      ],
      effects: ["discoverDevice"],
      useful: true,
    },
    {
      id: "ask-date",
      label: "Ask what date she selected",
      speaker: "anna",
      response: "Saturday, September 5.",
      facts: [{ label: "Selected date", value: "Saturday, September 5" }],
      effects: ["discoverDate"],
      useful: true,
    },
    {
      id: "check-account",
      label: "Check her account",
      speaker: "system",
      response:
        "Account: Active · Dog: Lola · Plan: Standard · Previous bookings: 3",
      facts: [
        { label: "Account", value: "Active, dog Lola, 3 previous bookings" },
      ],
      effects: ["checkAccount"],
      useful: true,
    },
    {
      id: "try-again",
      label: "Tell her to try again",
      speaker: "anna",
      response:
        "I’ve tried five times already… same thing every time. Nothing happens.",
      sobachkin:
        "She already tried. Users usually try before writing to us. Let’s learn something new instead.",
      useful: false,
    },
    {
      id: "promise-fix",
      label: "Promise the bug will be fixed",
      speaker: "anna",
      response: "Oh… okay. When? Lola really needs that Saturday slot.",
      sobachkin:
        "We just promised to fix a bug we can’t describe yet. Bold. Let’s get the facts first.",
      useful: false,
    },
    {
      id: "escalate",
      label: "Escalate to engineering",
      speaker: "system",
      response:
        "Engineering replies: “Works on my computer. What device? What date? Steps to reproduce?”",
      sobachkin:
        "See? Engineering needs exactly the details we haven’t collected yet.",
      useful: false,
    },
    {
      id: "close-ticket",
      label: "Close the ticket",
      speaker: "system",
      response: "Ticket re-opened automatically: the customer replied again.",
      sobachkin:
        "Closing a ticket doesn’t close the problem. It just moves it to tomorrow.",
      useful: false,
    },
  ] as SupportAction[],
  successSummary: [
    { label: "Customer", value: "Anna" },
    { label: "Dog", value: "Lola" },
    { label: "Device", value: "iPhone (Safari)" },
    { label: "Action", value: "Booking a grooming appointment" },
    { label: "Selected date", value: "Saturday, September 5" },
    { label: "Result", value: "“Book appointment” button does nothing" },
  ],
  successSobachkin: "Nice. We know enough to investigate.",
};

/**
 * The ticket the support chapter hands over to everyone downstream.
 * Shown wherever the player has to re-live Anna's exact scenario, so nobody
 * has to remember what she picked three chapters ago.
 */
export const bugTicket = {
  id: "CHC-1042",
  title: "Booking button does nothing",
  reporter: supportMission.customerName,
  quote: supportMission.customerMessage,
  facts: supportMission.successSummary,
  /** the exact combination that reproduces it, in Anna's words */
  scenario: {
    dog: "Lola",
    service: "Full Grooming",
    date: "Saturday, September 5",
    device: "iPhone (mobile view)",
  },
};
