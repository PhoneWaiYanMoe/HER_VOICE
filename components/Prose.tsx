import { parseArticleBody } from "@/lib/content";

/** Renders plain-text article and info bodies. Text only: React escapes everything. */
export function Prose({ body, lang, headingLevel = 2 }: { body: string; lang?: string; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div lang={lang} className="flex flex-col gap-3 text-[15px] leading-[1.6]">
      {parseArticleBody(body).map((block, index) => {
        if (block.type === "heading") {
          return (
            <Heading key={index} className="mt-3 text-[17px] font-semibold tracking-[-0.01em]">
              {block.text}
            </Heading>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="flex list-disc flex-col gap-1.5 pl-5 marker:text-p">
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{block.text}</p>;
      })}
    </div>
  );
}
