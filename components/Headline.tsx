import { splitHeadline, staggerTiming } from "@/lib/motion";

/**
 * A screen's headline, arriving word by word or letter by letter (Figma "text
 * stagger" on every screen). Screen readers get the whole sentence once.
 */
export function Headline({
  children,
  by = "word",
  total = 0.8,
  rise = 36,
  blur = 0,
}: {
  /** One string per line. */
  children: string | string[];
  by?: "word" | "letter";
  /** Seconds for the whole headline. */
  total?: number;
  /** How far below each piece starts, in px. */
  rise?: number;
  blur?: number;
}) {
  const text = Array.isArray(children) ? children : [children];
  const lines = text.map((line) => splitHeadline(line, by));
  const { each, step } = staggerTiming(lines.flat(2).length, total);
  let index = 0;

  return (
    <>
      <span className="sr-only">{text.join(" ")}</span>
      <span
        aria-hidden="true"
        style={{ "--hl-each": `${each}s`, "--hl-rise": `${rise}px`, "--hl-blur": `${blur}px` } as React.CSSProperties}
      >
        {lines.map((words, l) => (
          <span key={l} className="block">
            {words.map((pieces, w) => (
              // A word never breaks across lines; the space between words still can.
              <span key={w}>
                {w > 0 && " "}
                <span className="inline-block whitespace-nowrap">
                  {pieces.map((piece, p) => (
                    <span
                      key={p}
                      className="enter-text inline-block"
                      style={{ "--hl-delay": `${(index++ * step).toFixed(3)}s` } as React.CSSProperties}
                    >
                      {piece}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
