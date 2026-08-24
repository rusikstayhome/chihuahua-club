/** Sobachkin's job title, with occasional joke variants per chapter. */
export const sobachkinTitles: Record<string, string> = {
  default: "Senior Product Chihuahua",
  support: "Head of Human Support",
  qa: "Senior Bug Sniffer",
  design: "Principal Button Inspector",
  coding: "Senior Product Chihuahua",
  automation: "Senior Product Chihuahua",
  resolution: "Chief Bark Officer",
  reflection: "Senior Product Chihuahua",
};

export function sobachkinTitle(chapter: string): string {
  return sobachkinTitles[chapter] ?? sobachkinTitles.default;
}
