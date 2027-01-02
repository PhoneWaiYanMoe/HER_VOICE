# HerVoice: Technical Design

Version 1.0 (approved) · 2026-12-27 · Implements [REQUIREMENTS.md](REQUIREMENTS.md)

Screen mockups are on the design canvas: <https://claude.ai/artifact/8kF95D742ERmvxmo5EkSek>

## 1. Architecture

```
 Phone / laptop browser
   │  HTTPS only
   ▼
 Vercel (Hobby, free)
   Next.js App Router (TypeScript)
   ├─ Server Components: render pages, read data with the user's session
   ├─ Server Actions:    every write (post, report, approve…), Zod-validated
   ├─ Proxy (proxy.ts):  session refresh, CSP nonce, staff-route guard
   └─ Service worker:    caches Emergency sheet + quick exit (offline)
   │  supabase-js (user's JWT, anon key)     │ service-role key: server only,
   ▼                                          ▼ used just for member sign-up
 Supabase (Free)
   ├─ Auth:      members (alias + phrase), staff (email + password + TOTP)
   ├─ Postgres:  all tables, Row Level Security ON for every table
   │             triggers enforce trust levels, auto-hide, urgent flag
   │             SECURITY DEFINER functions for staff actions (always audited)
   └─ pg_cron:   nightly purge (30-day removed content, 12-month inactive)

 GitHub Actions (free): CI (lint, types, unit, RLS tests, e2e) + daily keep-alive ping
```

**Rendering decision (Day 1):** Next.js 16 enables *Cache Components* by default. With it on, any component that reads cookies (that is, the session) must sit behind `<Suspense>`, and the build fails otherwise. Nearly every HerVoice page reads the session, so we turned it **off** (`cacheComponents: false`) and use plain per-request rendering. At 100–500 users the speed difference is negligible, and per-request rendering is also what nonce-based CSP requires.

**Core principle: the database is the security boundary.** The Next.js UI hides buttons for convenience, but every rule (who can read pending posts, who can approve, trust levels) is enforced by Postgres RLS and triggers. A user calling the Supabase API directly with their own token gets exactly the same limits.

## 2. Identity design

### Members: alias + recovery phrase

Supabase Auth needs an email + password to sign someone in again on a new device. We give each member an auth account **whose "email" is derived from their phrase**. It's not a real address, and nothing is ever sent to it.

```
phrase      = 4 random words from a 2,048-word list (generated on the server, crypto RNG)
lookup_id   = HMAC-SHA256(PHRASE_PEPPER, normalise(phrase))   // pepper = server env secret, not in DB
auth email  = <first 32 hex of lookup_id>@members.invalid
auth pass   = normalise(phrase)                                // Supabase stores it bcrypt-hashed
```

- **Sign up** (server action): generate the phrase → create the auth user with the service-role key (email confirmation off) → a database trigger inserts the `profiles` row (random alias, e.g. "Linh #3041") → sign in → show the phrase once. The phrase exists only in that one response and in the page's memory, never in storage or logs. A global limit (`rate_limits.signups_per_hour`, default 100) stops mass account creation without keeping IP addresses.
- **Restore:** the user types the phrase → the server computes the email → `signInWithPassword`. A wrong phrase gives the same generic error and is rate-limited.
- **Why it's safe:** the database holds only a bcrypt hash and an HMAC-derived email. Even with a full database dump, guessing phrases needs the pepper, which lives only in Vercel env vars.
- **Decided:** 4 words (about 44 bits of randomness) for the demo. That's enough against online guessing with rate limits. For a real pilot we move to 5 words (about 55 bits), and CLAUDE.md records this.

### Staff
Normal Supabase email + password. Admin pages require a TOTP second factor: Supabase MFA, with `aal2` checked in middleware **and** in RLS via `auth.jwt()->>'aal'`.

## 3. Data model

All IDs are `uuid`. Timestamps are `timestamptz`. Multilingual staff content is stored as `jsonb` `{ "en": "...", "vi": "...", "my": "..." }`.

| Table | Key columns | Notes |
|---|---|---|
| `profiles` | `id` (= auth.users.id), `alias`, `avatar` (`linh`/`mya`), `role` (`member`/`moderator`/`admin`), `trust` (`new`/`trusted`), `approved_count`, `strikes`, `suspended_at`, `country` (default `VN`), `last_seen_at` | One row per account. Staff have staff roles. **No email column; members have no personal data.** |
| `posts` | `id`, `parent_id` (null = top-level post, else a reply), `author_id` (nullable: null = "Former member"), `tag`, `lang` (`en`/`vi`/`my`), `body`, `status` (`pending`/`published`/`hidden`/`removed`), `urgent`, `report_count`, `reject_reason`, `created_at`, `published_at`, `moderated_by`, `moderated_at`, `author_deleted_at` | Posts and replies share one table, so there's one moderation queue and one set of policies. |
| `reports` | `id`, `post_id`, `reporter_id`, `reason` (enum), `created_at` | `unique(post_id, reporter_id)`: one report per person per item. |
| `appeals` | `id`, `post_id`, `author_id`, `message`, `status` (`open`/`upheld`/`overturned`), `resolved_by`, `resolved_at` | `unique(post_id)`: one appeal per decision. |
| `organizations` | `id`, `name`, `description` jsonb, `categories` text[], `city`, `website`, `phone`, `verification` (`listed`/`contacted`/`verified`), `last_checked`, `published` | Support Hub. |
| `articles` | `id`, `slug`, `category` jsonb, `title` jsonb, `body` jsonb, `read_minutes`, `published` | Learn. |
| `saved_items` | `member_id`, `item_type` (`org`/`article`), `item_id`, `created_at` | PK on all three item columns. |
| `audit_log` | `id`, `staff_id`, `action`, `target_type`, `target_id`, `reason`, `created_at` | **No content text.** Insert only via functions; nobody can update or delete it. |
| `settings` | `key`, `value` jsonb | `report_threshold` (3), `trust_threshold` (3), `rate_limits`. |
| `danger_phrases` | `id`, `lang`, `phrase` | Keyword list for the urgent flag; editable by admins. |

Emergency numbers are **not** in the database. They're a static file in the app, so they work offline (EM-3).

## 4. Database rules (triggers)

| Trigger | When | Does |
|---|---|---|
| `on_auth_user_created` | Any auth account is created | Creates the `profiles` row with a random alias ("Linh #3041") and the chosen avatar. Role is always `member`. |
| `posts_before_insert` | Member inserts a post or reply | Forces `author_id = auth.uid()`; rejects if suspended or over the rate limit; replies only to published top-level posts; sets `status = published` if `trust = trusted`, else `pending`; sets `urgent` if the body contains any `danger_phrases` entry, in any language, case-insensitive. **Urgent items are always held as `pending`, even from trusted members**, so a person in danger reaches a moderator first. Members can't even send `status`/`urgent`: those columns aren't granted. |
| `reports_before_insert` | Report filed | Sets `reporter_id = auth.uid()`; rejects own posts, unpublished posts, suspended reporters and the rate limit. |
| `reports_after_insert` | Report filed | Increments `posts.report_count`; if ≥ `report_threshold`, sets `status = hidden` (MOD-2). |
| `on_approve` (inside `mod_approve()`) | Moderator approves | `approved_count += 1`; at `trust_threshold`, `trust = trusted` (MOD-1). |
| `on_strike` (inside `mod_strike()`) | Strike added | Strike 2 → `trust = new` (back to pre-moderation); strike 3 → `suspended_at = now()` (MOD-5). |
| `saved_items_before_insert` | Member saves an item | Only a **published** organisation or article can be saved (`HV008`). |
| `*_saved_cleanup` | Organisation or article deleted | Removes it from everyone's saved list. |

## 5. Row Level Security (deny by default)

`is_staff()` = role in (moderator, admin). `is_admin()` = role = admin **and** JWT `aal = aal2`.

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | own row; staff all; public view `public_profiles` exposes only `alias`, `avatar` | via sign-up function only | own `country`/`avatar` only; role/trust/strikes only through staff functions | own (via `delete_account()`) |
| `posts` | `status = published` **or** own **or** staff | signed-in member (trigger decides status) | ❌ members (no editing) · staff only via functions | own (via `delete_my_post()`, which soft-removes and purges later) |
| `reports` | staff only | signed-in, not own post, published only | ❌ | ❌ |
| `appeals` | own; staff | own removed post, once | ❌ (admin via function) | ❌ |
| `organizations` | `published = true`; staff all | admin | admin | admin |
| `articles` | `published = true`; staff all | admin | admin | admin |
| `saved_items` | own | own | ❌ | own |
| `audit_log` | admin | ❌ (functions only) | ❌ | ❌ |
| `settings` / `danger_phrases` | staff | admin | admin | admin |

**Staff actions** are `SECURITY DEFINER` Postgres functions (migration 4). Each one checks the caller's role, makes the change **and** writes `audit_log` in the same transaction, so an action can never happen without being logged (MOD-8).

| Function | Who | Does |
|---|---|---|
| `mod_approve` | staff | pending → published; author `approved_count + 1`; at `trust_threshold` → trusted (not with 2+ strikes) |
| `mod_reject(reason, strike)` | staff | → removed with a reason; optional strike. **Refused for urgent posts** (HV103) |
| `mod_hide` / `mod_restore` | staff | published ↔ hidden; restore resets `report_count` |
| `mod_keep_private` | staff | Urgent post off the feed **without** a violation: no strike, no appeal; the author sees a supportive note with Emergency and Support Hub links |
| `mod_escalate` | staff | Flags an item for an admin |
| `mod_suspend` / `mod_unsuspend` | staff | Severe violation, or lifting a suspension |
| `admin_resolve_appeal(overturn, note)` | admin + 2FA | Overturning republishes the post and takes back its strike |
| `admin_set_role` | admin + 2FA | Changes a role; never your own (no lock-out) |
| `staff_counts` | staff | Sidebar counts |

Strikes (`apply_strike`, internal): 1 = removed with reason, 2 = back to pre-moderation (`trust = new`, count reset), 3 = suspended. Admin edits to `organizations`, `articles`, `settings` and `danger_phrases` go straight to the tables (RLS `is_admin()`), and an `AFTER` trigger audits each insert, update or delete in the same transaction.

**Staff sign-in (Day 3):** `/staff/login` (email + password). Admins go to `/staff/verify`: on the first sign-in they scan a QR code (Supabase MFA, TOTP), afterwards they enter a 6-digit code. Without it they keep moderator tools only, and every admin page and admin RLS policy refuses them. The proxy sends signed-out visitors on `/staff/*` to the login, each staff page re-checks the role (`requireStaff()`), and the database checks it a third time. The first admin is created with `npm run staff:create -- <email> admin`; later staff are added in `/staff/team` (temporary password shown once).

**Two layers (Day 2 finding).** This Supabase project grants nothing to `anon`/`authenticated` by default, so migration 2 has explicit `GRANT`s as well as policies. Members get **column-level** insert rights only (`posts`: `parent_id, tag, lang, body`; `reports`: `post_id, reason`) and update rights only on `profiles.avatar` / `country`. Every other column is set by triggers or staff functions. A forged `status: "published"` therefore fails with a permission error before RLS is even reached.

**Own deletion** (`delete_my_post()`): sets `author_deleted_at` and `status = removed`. The item disappears for everyone, including its author; staff can still see it for moderation history, and the nightly job purges it after 30 days. Replies to a deleted post are removed with it.

**Error codes:** triggers raise `HV001`–`HV007` (no profile, suspended, can't reply here, rate limited, can't report, own post, not found). `lib/space.ts` maps them to translated messages. Day 4 adds `HV008` (saved item not found or unpublished) and `HV009` (a staff account can't delete itself).

**Account and retention functions (Day 4, migration 5):**

| Function | Who | Does |
|---|---|---|
| `delete_account(keep_posts)` | member | ME-3. The server action first checks the re-entered phrase maps to this account (HMAC email, constant-time compare). Deletes the posts, or keeps only **published** ones with `author_id = null` ("Former member"); then deletes the `auth.users` row, which cascades to the profile, saved items, reports, appeals and the password hash. Staff must be demoted first (`HV009`). |
| `touch_last_seen()` | member | Sets `last_seen_at = now()` at most once a day. Called from `getMember()` with `after()`, so it never slows a page. |
| `purge_expired()` | `pg_cron` (and the service role) | DATA-3, nightly at 03:00 ICT (`0 20 * * *` UTC). Deletes `removed` posts older than 30 days (unless an appeal is open), members inactive 12 months, `audit_log` older than 12 months, orphaned saved items; writes one `system_purge` audit row with the counts. |

**RLS tests** (`npm run test:rls`, Vitest). Docker isn't available on the dev machine, so they run against the linked Supabase project: each run creates throwaway accounts and deletes everything it wrote. They cover at least:
- A member can't read others' pending, hidden or removed posts.
- A member can't change `status`, `trust` or `role`.
- A member can't report twice or report their own post.
- A moderator can't edit organisations.
- An admin without 2FA can't edit organisations.
- Nobody can update or delete `audit_log`.
- The trigger ignores a client-sent `status = published` from a new member.

## 6. Key flows

**Post by a new member** → `posts_before_insert` sets `pending` (+ `urgent` if matched) → returned to the client → if `urgent`, the app opens the Emergency sheet → it appears in the moderator queue (urgent first) → `mod_approve()` sets `published`, adds 1 to `approved_count`, writes the audit log → it shows in the feed.

**Report** → insert into `reports` → trigger counts → at 3, `hidden` → appears in the queue as "Reported · auto-hidden" → moderator restores, or removes and adds a strike.

**Delete account** → user re-enters the phrase (re-authenticates) → `delete_account(keep_posts bool)` → either deletes the posts or sets `author_id = null` → deletes saved items, reports and the profile → the auth user is deleted on the server with the service-role key.

**Motion** → the Figma timelines ("Voices as light") as CSS only, in the Motion section of `app/globals.css`. Entrances use `enter()` from `lib/motion.ts`, headlines use `components/Headline.tsx`, and waves take `flow`, `seconds` and `draw`. `MotionStage` holds entrances below the fold until they are scrolled into view. Links that go a level deeper pass `transitionTypes={PUSH}`; other navigation dissolves. All of it is off under `prefers-reduced-motion`.

**Quick exit** → `window.location.replace('https://www.google.com/search?q=weather')`; triggered by the button, Esc pressed twice within 700 ms, or `devicemotion` shake: 3 jolts over 15 m/s² within 1 s (`createShakeDetector`). Where the browser asks for motion permission (iOS), Me › Quick exit shows "Turn on shake to exit". No state is kept on the device apart from the Supabase session cookie and the settings cookies below.

**Device settings (Day 4)** are httpOnly cookies set by Server Actions, never `localStorage` (SAFE-3): `hv_locale`, `hv_theme`, `hv_country` (emergency numbers, EM-2: VN default, TH, MM; numbers live in `lib/emergency.ts`), `hv_disguise` (SAFE-2: every tab title becomes "Notes"/"Ghi chú"/"မှတ်စု" and the icon a plain notepad, via `generateMetadata` in the root layout), `hv_autolock` (SAFE-4: after 5 idle minutes, or on returning to the tab after that long, a full-screen "Notes" dialog covers the page; it hides the screen, it is not a password lock), `hv_app_icon` (SAFE-5: the layout links `/icons/neutral.webmanifest` ("Notes") by default or `/icons/branded.webmanifest`; a manifest request carries no cookies, so the choice is made in the page head).

**Offline Emergency (EM-3)** → `public/sw.js` caches exactly one response, `/offline`: a static, script-free page (its own CSP `default-src 'none'`) listing every country's numbers in all three languages, since the worker can't read the language cookie. Page loads are network-only and fall back to it when offline. Nothing else is cached, so no posts or history stay on the device.

**Content (Day 4):** the Support Hub lists published organisations, verified partners first; search folds case and Vietnamese tone marks (`foldForSearch`) and needs every word to match. Article bodies are plain text (blank line = paragraph, `## ` heading, `- ` list), parsed by `parseArticleBody` and rendered as React text, never HTML. "Clear your traces" (LRN-3) is built in (`messages/*.json`, slug reserved). Me counts: **Posts** = own top-level posts, **Saved** = saved guides, **Contacts** = saved Support Hub entries.

**Nightly job** (`pg_cron`, 03:00 ICT) → hard-delete `removed` posts older than 30 days → delete members with `last_seen_at` older than 12 months → delete `audit_log` older than 12 months.

## 7. App structure (routes)

The locale is stored in a cookie (no `/en/` prefix), so URLs stay short and neutral.

| Route | Who | Screen |
|---|---|---|
| `/` | all | Home (mockup 1) |
| `/start`, `/restore` | visitors | Identity + recovery phrase (mockup 2), restore |
| `/space`, `/space/[id]` | all (post/reply needs a member) | SafeSpace feed and thread (mockup 3) |
| `/hub` | all | Support Hub (mockup 4) |
| `/learn`, `/learn/[slug]` | all | Learn |
| `/me` | member | Me & safety settings (mockup 5) |
| `/about`, `/privacy`, `/guidelines` | all | Info pages, linked from the footer |
| `/staff/login` | staff | Email + password (+ TOTP) |
| `/staff` (queue), `/staff/appeals`, `/staff/aliases` | moderator+ | Moderator dashboard (mockup 6) |
| `/staff/hub`, `/staff/learn`, `/staff/team`, `/staff/audit`, `/staff/settings` | admin (aal2) | Admin panels |

## 8. Visual design

**Status: approved 2026-12-27** (team-revised mockups on the canvas).

- **Tokens:** REQUIREMENTS §8, mapped to CSS variables (light and dark) and exposed to Tailwind as `p`, `pd`, `p-soft`, `p-softer`, `tint`, `bg`, `sf`, `chip`, `bd`, `bd-strong`, `tx`, `tx-2`, `mu`, `switch-off`, `al`, `gold`.
- **Type:** Be Vietnam Pro (UI and headings, weights 400/500/600/700), Playfair Display italic (wordmark only), Noto Sans Myanmar (Burmese), via `next/font`, self-hosted, so the browser never contacts Google at runtime. Headings are 600 weight with tight letter-spacing (−0.025em); body text is 15px / 1.5.
- **Shape language:** 12px radius on buttons and inputs, 20px on panels, 6px on badges, 10px on filter chips. Lists use divider rows rather than boxed cards; only featured items (Verified partner, own pending post, urgent queue item) get a filled or outlined panel.
- **Badges:** neutral outline for Listed / Waiting for review / Reported, `chip` grey for Contacted / New post, solid `pd` for ✓ Verified partner, solid `al` for URGENT.
- **Mascots:** direction A, as SVG components (`<Mascot who="linh|mya" size>`). The illustration at the top of Home overlaps both; avatars use a cropped head-and-shoulders view.
- **Layout (as approved):**
  - The language switch is in the Home header and in Me › Preferences.
  - Other headers show the brand, Exit and Emergency.
  - The bottom nav uses 11px labels.
  - The recovery phrase warning is a neutral panel with a primary-coloured icon.
- **Touch targets** ≥ 44 px; bottom tab bar on phones, left sidebar at ≥ 900 px. From 1100 px (the `wide:` breakpoint) screens use two columns up to 1200 px wide; guides and threads keep a narrow reading column.
- **Components:** Header, BottomNav/SideNav, ListRow, Panel, FilterChips (horizontal scroll), Badge, Button (primary/outline/danger), SegmentedControl, Switch, Sheet (Emergency, composer), Toast, Mascot, DemoBanner.

## 9. Security summary (detailed version goes into CLAUDE.md)

| Threat | Control |
|---|---|
| Identifying users after a data leak | No personal data collected; phrase stored only as bcrypt + peppered HMAC |
| Users reading or editing what they shouldn't | RLS on every table; tests in CI |
| Staff abuse or mistakes | Least-privilege roles, admin 2FA, append-only audit log |
| XSS through posts | React escapes output; no `dangerouslySetInnerHTML`; strict CSP |
| CSRF | Server Actions (origin check built in) + SameSite=Lax cookies |
| Spam / flooding | DB-level rate limits per member; Supabase Auth rate limits on sign-in |
| Secrets leaking | Service-role key and pepper only in server env; never `NEXT_PUBLIC_` |
| Abuser sees app on device | Quick exit with `location.replace`, tab disguise, neutral PWA icon, nothing in localStorage |
| Clickjacking / sniffing | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, HSTS, `nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` |
| Dependency vulnerabilities | Dependabot + `npm audit` in CI |
