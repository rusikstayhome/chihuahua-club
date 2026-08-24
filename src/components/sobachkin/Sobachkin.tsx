"use client";

export type SobachkinPose =
  | "neutral"
  | "happy"
  | "suspicious"
  | "thinking"
  | "proud"
  | "sleeping";

/**
 * Sobachkin — a small long-haired golden Chihuahua, drawn as a stylized SVG.
 * Golden/reddish coat, cream muzzle and chest, dark nose, slightly sleepy
 * but confident expression. Poses only change eyes / mouth / small props.
 */
export function Sobachkin({
  pose = "neutral",
  size = 96,
  className = "",
}: {
  pose?: SobachkinPose;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`Sobachkin the chihuahua, ${pose}`}
      className={className}
    >
      {/* fluffy chest */}
      <ellipse cx="60" cy="102" rx="34" ry="22" fill="#F3E3C6" />
      <ellipse cx="60" cy="98" rx="26" ry="16" fill="#F9EFD9" />

      {/* ears */}
      <path d="M18 44 L34 14 L46 40 Z" fill="#D99A4E" />
      <path d="M102 44 L86 14 L74 40 Z" fill="#D99A4E" />
      <path d="M24 40 L34 22 L42 39 Z" fill="#F0CFA0" />
      <path d="M96 40 L86 22 L78 39 Z" fill="#F0CFA0" />

      {/* head fluff */}
      <ellipse cx="60" cy="58" rx="38" ry="34" fill="#E3A857" />
      <ellipse cx="34" cy="66" rx="10" ry="14" fill="#DD9E4B" />
      <ellipse cx="86" cy="66" rx="10" ry="14" fill="#DD9E4B" />

      {/* cream muzzle / face patch */}
      <ellipse cx="60" cy="72" rx="20" ry="16" fill="#F9EFD9" />
      <ellipse cx="60" cy="52" rx="9" ry="12" fill="#EFC084" />

      {/* eyes */}
      {pose === "sleeping" ? (
        <g stroke="#3B2A1A" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M40 58 q6 4 12 0" />
          <path d="M68 58 q6 4 12 0" />
        </g>
      ) : pose === "suspicious" ? (
        <g>
          <rect x="41" y="55" width="10" height="5" rx="2.5" fill="#3B2A1A" />
          <rect x="69" y="55" width="10" height="5" rx="2.5" fill="#3B2A1A" />
          <line
            x1="38"
            y1="51"
            x2="52"
            y2="53"
            stroke="#3B2A1A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="82"
            y1="51"
            x2="68"
            y2="53"
            stroke="#3B2A1A"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ) : pose === "happy" || pose === "proud" ? (
        <g stroke="#3B2A1A" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M41 59 q5 -6 10 0" />
          <path d="M69 59 q5 -6 10 0" />
        </g>
      ) : (
        <g>
          <circle cx="46" cy="58" r="4.6" fill="#3B2A1A" />
          <circle cx="74" cy="58" r="4.6" fill="#3B2A1A" />
          <circle cx="47.6" cy="56.4" r="1.4" fill="#FFF" />
          <circle cx="75.6" cy="56.4" r="1.4" fill="#FFF" />
          {/* slightly sleepy lids */}
          <path d="M41 54 q5 -3 10 -1" stroke="#C98A3D" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M69 53 q5 -2 10 1" stroke="#C98A3D" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* nose */}
      <ellipse cx="60" cy="68" rx="5.5" ry="4.2" fill="#2A1C10" />
      <ellipse cx="58.4" cy="66.8" rx="1.6" ry="1" fill="#5a4632" />

      {/* mouth */}
      {pose === "happy" || pose === "proud" ? (
        <path
          d="M52 76 q8 8 16 0"
          stroke="#3B2A1A"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      ) : pose === "sleeping" ? (
        <path
          d="M55 78 q5 2 10 0"
          stroke="#3B2A1A"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M60 72 q0 5 -5 6 M60 72 q0 5 5 6"
          stroke="#3B2A1A"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      )}

      {/* tongue when happy */}
      {pose === "happy" && (
        <path d="M56 79 q4 7 8 0 z" fill="#E8735A" />
      )}

      {/* props */}
      {pose === "suspicious" && (
        <g>
          <circle
            cx="94"
            cy="84"
            r="11"
            fill="rgba(255,255,255,0.55)"
            stroke="#3B2A1A"
            strokeWidth="3"
          />
          <line
            x1="101"
            y1="92"
            x2="110"
            y2="102"
            stroke="#3B2A1A"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      )}
      {pose === "thinking" && (
        <g fill="#7A6650" fontFamily="sans-serif" fontWeight="bold">
          <circle cx="98" cy="34" r="3" opacity="0.5" />
          <circle cx="105" cy="24" r="4.5" opacity="0.7" />
          <circle cx="113" cy="12" r="6" opacity="0.9" />
        </g>
      )}
      {pose === "sleeping" && (
        <text
          x="92"
          y="30"
          fontSize="16"
          fontWeight="bold"
          fill="#7A6650"
          fontFamily="sans-serif"
        >
          z z
        </text>
      )}
      {pose === "proud" && (
        <g>
          <path
            d="M20 30 l3 6 6 1 -4.5 4.5 1 6.5 -5.5 -3 -5.5 3 1 -6.5 L11 37 l6 -1 z"
            fill="#D9A62E"
          />
        </g>
      )}
    </svg>
  );
}
