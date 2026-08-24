"use client";

import { ReactNode } from "react";
import { Sobachkin, SobachkinPose } from "@/components/sobachkin/Sobachkin";

/** Sobachkin speaking in a warm bubble next to his avatar. */
export function SobachkinSays({
  children,
  pose = "neutral",
  title,
}: {
  children: ReactNode;
  pose?: SobachkinPose;
  title?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0 rounded-full bg-surface p-1 shadow-card">
        <Sobachkin pose={pose} size={56} />
      </div>
      <div className="relative max-w-prose rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-card">
        {title && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-caramel">
            Sobachkin · {title}
          </p>
        )}
        <div className="text-[15px] leading-relaxed text-ink">{children}</div>
      </div>
    </div>
  );
}
