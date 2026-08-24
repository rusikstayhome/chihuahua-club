import { ProfessionId } from "@/game/engine/types";

export type ProfessionReveal = {
  id: ProfessionId;
  /** "You just tried …" */
  name: string;
  explanation: string;
  extra?: string;
  skills: string[];
  accentClass: string; // tailwind text color class for the role accent
  chipClass: string; // tailwind bg class for the role accent chip
  enjoyOptions: string[];
};

export const professions: Record<ProfessionId, ProfessionReveal> = {
  support: {
    id: "support",
    name: "Technical Support",
    explanation:
      "Technical Support helps users solve problems and often investigates what happened before involving the engineering team.",
    skills: [
      "communication",
      "curiosity",
      "patience",
      "investigation",
      "problem solving",
    ],
    accentClass: "text-role-support",
    chipClass: "bg-role-support",
    enjoyOptions: [
      "Talking to the customer",
      "Figuring out what really happened",
      "Turning a messy story into clear facts",
    ],
  },
  qa: {
    id: "qa",
    name: "Quality Assurance (QA)",
    explanation:
      "QA Engineers explore products, look for problems, reproduce bugs, and help teams understand when and why something breaks.",
    skills: [
      "curiosity",
      "attention to detail",
      "systematic thinking",
      "clear writing",
    ],
    accentClass: "text-role-qa",
    chipClass: "bg-role-qa",
    enjoyOptions: [
      "Trying different combinations",
      "The moment the bug appeared",
      "Writing the bug report",
    ],
  },
  design: {
    id: "design",
    name: "Product / UI Design",
    explanation:
      "Product designers decide how interfaces should communicate, behave, and guide people through tasks.",
    extra: "Design is not only about making things look pretty.",
    skills: [
      "visual thinking",
      "empathy",
      "prioritization",
      "communication",
      "problem solving",
    ],
    accentClass: "text-role-design",
    chipClass: "bg-role-design",
    enjoyOptions: [
      "Comparing the three versions",
      "Adjusting the screen myself",
      "Thinking about what users notice first",
    ],
  },
  coding: {
    id: "coding",
    name: "Software Development / Design Engineering",
    explanation:
      "Developers turn ideas and designs into working product behavior by giving computers precise instructions.",
    extra:
      "Design Engineers often work especially close to user interfaces and combine design thinking with coding.",
    skills: [
      "logic",
      "precision",
      "problem solving",
      "building things",
    ],
    accentClass: "text-role-coding",
    chipClass: "bg-role-coding",
    enjoyOptions: [
      "Seeing the preview change instantly",
      "Making the button work",
      "Understanding how the pieces connect",
    ],
  },
  automation: {
    id: "automation",
    name: "QA Automation",
    explanation:
      "Automation QA Engineers create tests that computers can repeat automatically so teams can detect broken behavior quickly.",
    skills: [
      "logic",
      "systems thinking",
      "attention to detail",
      "repetition reduction",
      "coding",
    ],
    accentClass: "text-role-automation",
    chipClass: "bg-role-automation",
    enjoyOptions: [
      "Building the test step by step",
      "Watching the test run by itself",
      "Never doing the same check twice",
    ],
  },
};
