// Fills the linked Supabase project with community content (DEMO-1):
//   npm run db:seed              add or refresh the posts, guides and services
//   npm run db:seed -- --remove  take exactly those rows out again
//
// Every row has a fixed id derived from its key, so running it again updates
// the same rows and moves the post times up to now (handy before a demo). Rows
// written by members, or added by admins in /staff, are never touched; the one
// exception is that --remove also deletes members' replies to a removed post.
// Edits made in /staff to seeded rows are overwritten by the next run.
// Needs .env.local with the secret key. Content is in scripts/seed/.
import { createHash, randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { articles } from "./seed/articles.mjs";
import { organizations } from "./seed/organizations.mjs";
import { AUTHORS, posts } from "./seed/posts.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}
const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

const HOUR = 3_600_000;
const now = Date.now();

/** A stable UUID for a seed key. */
function idFor(kind, key) {
  const h = createHash("sha256").update(`hervoice-seed:${kind}:${key}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function check(step, error) {
  if (!error) return;
  console.error(`${step}: ${error.message}`);
  process.exit(1);
}

const authorIds = AUTHORS.map((_, i) => idFor("author", i));
const ids = {
  posts: posts.map((p) => idFor("post", p.key)),
  organizations: organizations.map((o) => idFor("org", o.key)),
  articles: articles.map((a) => idFor("article", a.slug)),
};

async function existingAuthors() {
  const { data, error } = await db.from("profiles").select("id").in("id", authorIds);
  check("Reading members", error);
  return new Set(data.map((row) => row.id));
}

if (process.argv.includes("--remove")) {
  for (const table of ["posts", "organizations", "articles"]) {
    const { error, count } = await db.from(table).delete({ count: "exact" }).in("id", ids[table]);
    check(`Removing ${table}`, error);
    console.log(`Removed ${count} ${table}`);
  }
  const present = await existingAuthors();
  for (const id of present) check("Removing a member", (await db.auth.admin.deleteUser(id)).error);
  console.log(`Removed ${present.size} members`);
  process.exit(0);
}

// Members: a random password nobody keeps, so these accounts can't be signed in to.
const present = await existingAuthors();
for (const [i, avatar] of AUTHORS.entries()) {
  if (present.has(authorIds[i])) continue;
  const { error } = await db.auth.admin.createUser({
    id: authorIds[i],
    email: `seed-${i}@members.invalid`,
    password: randomBytes(32).toString("base64url"),
    email_confirm: true,
    user_metadata: { avatar },
  });
  check("Creating a member", error);
}
{
  // Joined a month ago, so they don't use up the hourly sign-up limit.
  const { error } = await db
    .from("profiles")
    .update({ created_at: new Date(now - 30 * 24 * HOUR).toISOString(), last_seen_at: new Date(now).toISOString() })
    .in("id", authorIds);
  check("Updating members", error);
}

const row = (at, fields) => ({
  parent_id: null,
  tag: null,
  status: "published",
  urgent: false,
  created_at: new Date(at).toISOString(),
  published_at: new Date(at).toISOString(),
  ...fields,
});
const postRows = posts.map((p, i) =>
  row(now - p.hoursAgo * HOUR, {
    id: ids.posts[i],
    author_id: authorIds[p.by],
    tag: p.tag,
    lang: p.lang,
    body: p.body,
  }),
);
// Replies arrive over the first day, or over the time there has been so far.
const replyRows = posts.flatMap((p, i) =>
  p.replies.map((r, n) => {
    const span = Math.min(p.hoursAgo * 0.85, 26);
    return row(now - (p.hoursAgo - (span * (n + 1)) / (p.replies.length + 0.5)) * HOUR, {
      id: idFor("reply", `${p.key}:${n}`),
      parent_id: ids.posts[i],
      author_id: authorIds[r.by],
      lang: r.lang,
      body: r.body,
    });
  }),
);
check("Posts", (await db.from("posts").upsert(postRows)).error);
check("Replies", (await db.from("posts").upsert(replyRows)).error);

const orgRows = organizations.map(({ key, checked, ...org }, i) => ({
  ...org,
  id: idFor("org", key),
  last_checked: new Date(now - checked * 24 * HOUR).toISOString().slice(0, 10),
  published: true,
  sort_order: (i + 1) * 10,
}));
check("Organisations", (await db.from("organizations").upsert(orgRows)).error);

const articleRows = articles.map(({ minutes, ...article }, i) => ({
  ...article,
  id: ids.articles[i],
  read_minutes: minutes,
  published: true,
  sort_order: (i + 1) * 10,
}));
check("Articles", (await db.from("articles").upsert(articleRows)).error);

console.log(
  `Seeded ${postRows.length} posts, ${replyRows.length} replies, ${orgRows.length} services, ${articleRows.length} guides.`,
);
