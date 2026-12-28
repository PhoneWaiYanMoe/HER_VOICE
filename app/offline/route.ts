import en from "@/messages/en.json";
import my from "@/messages/my.json";
import vi from "@/messages/vi.json";
import { EMERGENCY_NUMBERS, countries } from "@/lib/emergency";

/**
 * EM-3: the one page the service worker keeps for offline use. Static HTML,
 * in all three languages because the worker can't read the language cookie,
 * with every country's numbers as tap-to-call links. No scripts at all.
 */
export const dynamic = "force-static";

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function GET() {
  const langs = [
    { code: "en", m: en },
    { code: "vi", m: vi },
    { code: "my", m: my },
  ] as const;

  const intro = langs
    .map(({ code, m }) => `<p lang="${code}"><b>${escape(m.offline.title)}</b> · ${escape(m.offline.lead)}</p>`)
    .join("");

  const sections = countries
    .map((country) => {
      const names = langs.map(({ m }) => m.countries[country]).join(" · ");
      const lines = EMERGENCY_NUMBERS[country]
        .map(
          (line) =>
            `<li><a href="tel:${line.number}"><span>${langs
              .map(({ code, m }) => `<span lang="${code}">${escape(m.emergency[line.labelKey])}</span>`)
              .join("<br>")}</span><strong>${line.number}</strong></a></li>`,
        )
        .join("");
      return `<section><h2>${escape(names)}</h2><ul>${lines}</ul></section>`;
    })
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escape(en.emergency.title)}</title>
<style>
body{margin:0;font-family:system-ui,"Noto Sans Myanmar",sans-serif;font-size:15px;line-height:1.5;background:#fff;color:#211a2b}
main{max-width:520px;margin:0 auto;padding:20px}
h1{font-size:22px;margin:0 0 8px;border-top:6px solid #b3261e;padding-top:14px}
h2{font-size:15px;margin:22px 0 8px}
p{margin:0 0 6px;color:#675f70}
ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
a{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:56px;padding:8px 16px;border:1px solid #e5e1ea;border-radius:12px;background:#f7f5fa;color:#211a2b;text-decoration:none;font-weight:600}
strong{font-size:22px;color:#b3261e}
@media (prefers-color-scheme:dark){body{background:#15111b;color:#f1edf5}p{color:#b5adbf}a{background:#1f1928;border-color:#3a3245;color:#f1edf5}strong{color:#ff8a80}}
</style>
</head>
<body><main><h1>${langs.map(({ m }) => escape(m.emergency.title)).join(" · ")}</h1>${intro}${sections}</main></body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
