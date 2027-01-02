import { heading } from "@/components/ui";
import { parseArticleBody, type ArticleBlock } from "@/lib/content";
import { enter } from "@/lib/motion";

/** Gold dot bullets (Figma "Step"), on light or night ground. */
function Steps({ items, night = false }: { items: string[]; night?: boolean }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item, i) => (
        <li key={i} className={`flex gap-3 text-[15px] leading-[1.45] ${night ? "text-on-deep-mu" : ""}`}>
          <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-gold" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Blocks({ blocks, night = false }: { blocks: ArticleBlock[]; night?: boolean }) {
  return blocks.map((block, i) =>
    block.type === "list" ? (
      <Steps key={i} items={block.items} night={night} />
    ) : block.type === "paragraph" ? (
      <p key={i} className={`text-[15px] leading-[1.45] ${night ? "text-on-deep-mu" : ""}`}>
        {block.text}
      </p>
    ) : null,
  );
}

/**
 * Renders plain-text article and info bodies. Text only: React escapes everything.
 * `guide` is the Figma guide page: a large intro, sections with gold steps, and
 * the last section as a night card ("Before you put the phone down"). Its
 * sections rise one after another.
 */
export function Prose({
  body,
  lang,
  headingLevel = 2,
  variant = "plain",
}: {
  body: string;
  lang?: string;
  headingLevel?: 2 | 3;
  variant?: "plain" | "guide";
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const blocks = parseArticleBody(body);

  if (variant === "guide") {
    const firstHeading = blocks.findIndex((b) => b.type === "heading");
    const intro = firstHeading === -1 ? blocks : blocks.slice(0, firstHeading);
    const sections: { title: string; blocks: ArticleBlock[] }[] = [];
    for (const block of firstHeading === -1 ? [] : blocks.slice(firstHeading)) {
      if (block.type === "heading") sections.push({ title: block.text, blocks: [] });
      else sections.at(-1)?.blocks.push(block);
    }
    const last = sections.length > 1 ? sections.at(-1) : undefined;
    const middle = last ? sections.slice(0, -1) : sections;

    return (
      <div lang={lang} className="flex flex-col gap-[34px]">
        {intro.map((block, i) =>
          block.type === "list" ? (
            <Steps key={i} items={block.items} />
          ) : (
            <p key={i} {...enter({ delay: 0.6, y: 24 }, "text-[17px] leading-[1.47]")}>
              {block.type === "paragraph" ? block.text : null}
            </p>
          ),
        )}
        {middle.map((section, i) => (
          <section key={i} {...enter({ delay: 0.8 + Math.min(i, 3) * 0.15, y: 40 }, "flex flex-col gap-3")}>
            <Heading className={`${heading} text-[25px] text-pd [&:lang(my)]:text-[21px]`}>{section.title}</Heading>
            <Blocks blocks={section.blocks} />
          </section>
        ))}
        {last && (
          <section {...enter({ delay: 1.5, y: 40 }, "flex flex-col gap-2 rounded-[28px] bg-night p-[22px]")}>
            <Heading className={`${heading} text-[24px] text-white [&:lang(my)]:text-[20px]`}>{last.title}</Heading>
            <Blocks blocks={last.blocks} night />
          </section>
        )}
      </div>
    );
  }

  return (
    <div lang={lang} className="flex flex-col gap-3 text-[15px] leading-[1.6]">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <Heading key={index} className={`${heading} mt-3 text-[20px] text-pd`}>
              {block.text}
            </Heading>
          );
        }
        if (block.type === "list") return <Steps key={index} items={block.items} />;
        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}
