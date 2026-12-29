/**
 * Mascot direction A ("Portrait friends"), from the approved design canvas.
 * Linh: long hair, lotus clip, áo dài collar. Mya: hair bun, gold flower, thanaka.
 */

function LinhShapes() {
  return (
    <>
      <path d="M30 60 C28 30 46 18 60 18 C78 18 94 30 90 62 L92 104 L28 104 Z" fill="#33224A" />
      <rect x="52" y="70" width="16" height="18" fill="#E9B48F" />
      <path d="M22 120 C24 98 40 86 60 86 C80 86 96 98 98 120 Z" fill="#8B5BBF" />
      <path d="M51 84 H69 V91 H51 Z" fill="#5C3585" />
      <path d="M60 91 V120" stroke="#5C3585" strokeWidth="1.5" />
      <ellipse cx="60" cy="54" rx="20" ry="23" fill="#F3C6A0" />
      <path d="M38 52 C38 30 52 25 62 25 C77 25 85 36 82 50 C74 41 62 37 50 43 C45 46 41 49 38 52 Z" fill="#33224A" />
      <path
        d="M49 57 Q53 53 57 57 M63 57 Q67 53 71 57"
        stroke="#211A2B"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="47" cy="65" r="4" fill="#C98E68" opacity=".45" />
      <circle cx="73" cy="65" r="4" fill="#C98E68" opacity=".45" />
      <path d="M55 67 Q60 72 65 67" stroke="#A0505A" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="81" cy="36" r="5" fill="#B9A0D6" />
      <circle cx="81" cy="36" r="2" fill="#EFE9F7" />
    </>
  );
}

/** `alive` makes Mya blink now and then (big illustrations only, so feeds stay calm). */
function MyaShapes({ alive = false }: { alive?: boolean }) {
  return (
    <>
      <circle cx="60" cy="21" r="12" fill="#211A2B" />
      <circle cx="71" cy="15" r="4" fill="#E9B44C" />
      <circle cx="75" cy="20" r="3" fill="#E9B44C" />
      <rect x="52" y="70" width="16" height="18" fill="#C98E68" />
      <path d="M22 120 C24 98 40 86 60 86 C80 86 96 98 98 120 Z" fill="#B9A0D6" />
      <path d="M50 86 L60 98 L70 86" stroke="#EFE9F7" strokeWidth="3" fill="none" strokeLinejoin="round" />
      <ellipse cx="60" cy="55" rx="20" ry="23" fill="#D9A27C" />
      <path d="M38 56 C35 33 48 27 60 27 C72 27 85 33 82 56 C78 42 70 36 60 36 C50 36 42 42 38 56 Z" fill="#211A2B" />
      <ellipse cx="46" cy="64" rx="6" ry="5" fill="#F3E3B8" opacity=".95" />
      <ellipse cx="74" cy="64" rx="6" ry="5" fill="#F3E3B8" opacity=".95" />
      <g className={alive ? "animate-blink" : undefined}>
        <circle cx="52" cy="56" r="2.6" fill="#211A2B" />
        <circle cx="68" cy="56" r="2.6" fill="#211A2B" />
        <circle cx="53" cy="55" r=".9" fill="#FFFFFF" />
        <circle cx="69" cy="55" r=".9" fill="#FFFFFF" />
      </g>
      <path d="M55 67 Q60 72 65 67" stroke="#8A4048" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  );
}

/** Round avatar, cropped to head and shoulders. Decorative: the alias text names the person. */
export function MascotAvatar({
  who,
  size = 40,
  ground = "#D8C9EA",
  className = "",
  alive = false,
}: {
  alive?: boolean;
  who: "linh" | "mya";
  size?: number;
  /** Circle colour behind the portrait. */
  ground?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={who === "linh" ? "16 12 88 88" : "16 6 88 88"}
      aria-hidden="true"
      focusable="false"
      className={`block shrink-0 rounded-full ${className}`}
      style={{ background: ground }}
    >
      <rect width="120" height="120" fill={ground} />
      {who === "linh" ? <LinhShapes /> : <MyaShapes alive={alive} />}
    </svg>
  );
}

/** Welcome (2026-12-28 design): both friends, large, rising from the bottom of the violet screen. */
export function WelcomeIllustration({ alt, className = "" }: { alt: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 390 340"
      role="img"
      aria-label={alt}
      preserveAspectRatio="xMidYMax meet"
      className={`block h-auto w-full ${className}`}
    >
      <circle cx="195" cy="196" r="178" fill="#D8C9EA" />
      {/* The outer groups move; the inner ones keep their placement. */}
      <g className="animate-float" style={{ animationDelay: "-2.5s" }}>
        <g transform="translate(130 38) scale(2.52)">
          <MyaShapes alive />
        </g>
      </g>
      <g className="animate-float">
        <g transform="translate(-32 38) scale(2.52)">
          <LinhShapes />
        </g>
      </g>
    </svg>
  );
}

/** Home "To talk" card: the two friends at the bottom of the card. Decorative. */
export function TalkIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 -10 350 200" aria-hidden="true" focusable="false" className={`block h-auto ${className}`}>
      <circle cx="175" cy="140" r="138" fill="#D8C9EA" />
      <g className="animate-float" style={{ animationDelay: "-2.5s" }}>
        <g transform="translate(138 -8) scale(1.65)">
          <MyaShapes alive />
        </g>
      </g>
      <g className="animate-float">
        <g transform="translate(20 -8) scale(1.65)">
          <LinhShapes />
        </g>
      </g>
    </svg>
  );
}
