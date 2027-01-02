# HerVoice — Requirements Specification

Version 1.0 · 2026-12-27 · Status: approved after requirements interview

## 1. Purpose and context

HerVoice is an anonymous, trilingual (English / Vietnamese / Burmese) web app. Women and LGBTQ+ people in Vietnam, including Myanmar migrants, can use it to find verified support services, talk with peers safely, and learn about their rights.

This release is built for a **national business competition**:

- **Audience:** judges, teammates and testers, not people in real danger. All community content is clearly fictional demo data.
- **Scale:** 100–500 users. Stability matters more than scale.
- **Cost:** zero. Free tiers only (Vercel Hobby, Supabase Free, GitHub).
- **Architecture:** production-shaped, so the same system can grow into a real pilot with partner NGOs. The path there is documented in `CLAUDE.md`.

The existing `index.html` is the original UI prototype. The approved visual design (palette, type, mascots) is in §8 and on the design canvas.

## 2. Users and roles

| Role | Who | Authentication | Capabilities |
|---|---|---|---|
| **Visitor** | Anyone, not signed in | None | Read approved posts, Support Hub, Learn, Emergency, About, Privacy |
| **Member** | Anonymous user | Alias + recovery phrase | Visitor capabilities, plus post, reply, report, save items, delete own content and account |
| **Moderator** | Team member | Email + password | Review the queue, approve or reject, handle reports, hide content, issue strikes, suspend aliases |
| **Admin** | Team lead | Email + password + TOTP 2FA | Moderator capabilities, plus edit Support Hub and Learn, manage staff, change settings |
| *Volunteer* | *Reserved* | — | *Not in v1. Used later for supported chat.* |

## 3. Functional requirements

IDs are referenced in the plan and the tests.

### 3.1 Identity (ID)
- **ID-1** A first-time member gets an auto-generated alias (e.g. "Linh #3041" or "Mya #2210") and a recovery phrase of 4 random words. No email, phone number or real name is ever requested or stored.
- **ID-2** The recovery phrase is shown once, with a clear warning: "Write this down. If you lose it, your account cannot be recovered."
- **ID-3** The phrase is stored only as a slow salted hash (like a password).
- **ID-4** A member can restore their account on any device by entering the phrase.
- **ID-5** Staff sign in with email + password. Admins must also pass TOTP 2FA.

### 3.2 SafeSpace (SS)
- **SS-1** Members can create a post with text (max 2,000 characters), one topic tag (Share, LGBTQ+, Support, Safety, Equality) and a language (en/vi/my, auto-suggested from the interface language).
- **SS-2** Before posting, the composer warns members not to include names, addresses or phone numbers.
- **SS-3** Members can reply to approved posts (max 1,000 characters).
- **SS-4** The feed shows approved posts, newest first, and can be filtered by tag and by language (default: interface language + "All").
- **SS-5** Posts are shown in their original language with a language tag. There is **no machine translation**.
- **SS-6** Members can report a post or reply, with a reason. They can report each item only once.
- **SS-7** Members can delete their own posts and replies at any time.
- **SS-8** Authors see their own pending items labelled "Waiting for review". Other users never see them.

### 3.3 Moderation (MOD)
- **MOD-1 Trust levels.** Content from a new alias is **pending** until a moderator approves it. Once an alias has **3 approved items**, it becomes trusted and its new content is published immediately.
- **MOD-2 Auto-hide.** Content that receives **N reports** (default 3, set by an admin) is hidden automatically until a moderator decides.
- **MOD-3** The moderator dashboard shows the pending queue, reported items and urgent items, oldest first within each.
- **MOD-4** Actions: approve, reject (with a reason from a fixed list), hide, restore, add a strike.
- **MOD-5 Strikes.**
  1. Content removed, and the author sees the reason.
  2. Second strike: the alias returns to pre-moderation.
  3. Third strike, or a severe violation: the alias is suspended.
- **MOD-6 Appeal.** A member can appeal once per decision with a short message. An admin resolves it.
- **MOD-7 Urgent disclosures.** Content matching danger keywords in all three languages (e.g. "he will kill me", "I'm in danger now") is flagged **urgent** and goes to the top of the queue. Its author is shown the Emergency sheet immediately. Urgent disclosures are never treated as rule violations.
- **MOD-8 Audit log.** Every staff action is logged with the staff member, action, target ID, timestamp and reason. The log stores **no content text**.

### 3.4 Support Hub (HUB)
- **HUB-1** Lists organisations with name, description and category tags in en/vi/my, public contact channels, and a city or region.
- **HUB-2** Each entry has a verification stage: **Listed** (public info only), **Contacted**, or **Verified partner**. Each entry also has a "last checked" date. Only organisations that have agreed may show "Verified partner".
- **HUB-3** Searchable by text and filterable by category.
- **HUB-4** Members can save entries to their Me page.
- **HUB-5** Admins create and edit entries in an admin panel, filling in all three languages. If a language is missing, the English text is shown with a "Not yet translated" note.

### 3.5 Learn (LRN)
- **LRN-1** Articles with category, title, read time and body in en/vi/my. Edited by admins (same fallback rule as HUB-5).
- **LRN-2** Members can save articles.
- **LRN-3** Includes a "Clear your traces" guide (private browsing and deleting history in Chrome and Safari).

### 3.6 Emergency (EM)
- **EM-1** The Emergency button is visible on every page and opens a sheet of emergency numbers as tap-to-call links.
- **EM-2** Numbers depend on **country** (default Vietnam: 113 police, 115 ambulance, 111 child protection), not on interface language.
- **EM-3** The Emergency sheet works **offline** (cached by the service worker) and doesn't depend on the database.

### 3.7 Device safety (SAFE)
- **SAFE-1 Quick exit:** a header button, pressing Esc twice within 700 ms, or shaking the phone (mobile). It immediately calls `location.replace()` to a neutral site, so pressing Back doesn't return to HerVoice.
- **SAFE-2** A setting on the Me page changes the browser tab title and favicon to a neutral disguise ("Notes").
- **SAFE-3** Only the session token is kept in browser storage. No drafts, cached posts or history.
- **SAFE-4** Optional auto-lock (off by default). After N minutes of inactivity a neutral screen is shown.
- **SAFE-5** The installed PWA uses a neutral name and icon by default. Branded is an option.
- **SAFE-6** An honest note explains that quick exit can't erase browser history or defeat spyware.

### 3.8 Me / account (ME)
- **ME-1** Shows the alias, counts (posts, saved items, contacts) and saved items.
- **ME-2** Settings: language, country, theme (follow device / light / dark), disguise, auto-lock.
- **ME-3** **Delete account**, confirmed with the recovery phrase. The member chooses to *delete their posts too* (default) or *keep them anonymised as "Former member"*. Saved items, reports and the recovery hash are always deleted.

### 3.9 Public information pages (INFO)
- **INFO-1** About: the problem, who it serves, impact, the sustainability model, and the team.
- **INFO-2** Privacy & Safety: what is stored, what is never stored, retention periods, moderation and limits, written in plain language in all three languages.
- **INFO-3** Community guidelines.
- **INFO-4** These pages are linked from the footer, not the main navigation.

### 3.10 Demo support (DEMO)
- **DEMO-1** A seed script (`npm run db:seed`) loads 30 fictional posts across all languages and tags, 79 replies, 24 invented Support Hub entries and 14 Learn articles.
- **DEMO-2** A reset script wipes community data and reseeds it.
- **DEMO-3** A site-wide "Demo" banner can be turned on or off with an environment variable.
- **DEMO-4** A demo moderator account for the live approval walkthrough.

## 4. Community guidelines (summary)

1. No identifying information, about yourself or anyone else.
2. No hate, harassment or threats.
3. No sexual or explicit content.
4. No selling, recruiting, or offers of jobs, travel or money (a trafficking red flag).
5. No medical or legal claims presented as professional advice.

## 5. Data and privacy requirements (DATA)

- **DATA-1** Never collected: real name, email or phone number (members), IP addresses (in app tables), location, contacts, device identifiers.
- **DATA-2** No third-party analytics, ads or tracking scripts. At most, Vercel Web Analytics, which is cookieless and aggregate only.
- **DATA-3** Retention:
  - Rejected or removed content is purged after **30 days**.
  - Inactive member accounts are deleted after **12 months**.
  - Audit logs are kept for **12 months**.
- **DATA-4** All database access is enforced by **Postgres Row Level Security**. The UI is never the only barrier.
- **DATA-5** Secrets (the service-role key) exist only on the server and never in client code.
- **DATA-6** Designed with Vietnam's Decree 13/2023/ND-CP on personal data protection in mind: data minimisation, the right to deletion, and a transparent notice.

## 6. Non-functional requirements (NFR)

| ID | Requirement |
|---|---|
| NFR-1 | Mobile-first. Works on low-end Android (Chrome, Samsung Internet) and iPhone Safari; desktop layout for staff. |
| NFR-2 | First page usable in under 3 seconds on slow 4G; under 200 KB of JavaScript on public pages. |
| NFR-3 | WCAG 2.1 AA: contrast in light and dark, keyboard access, screen-reader labels, reduced motion respected. |
| NFR-4 | Burmese font (Noto Sans Myanmar) loads only when Burmese is in use. |
| NFR-5 | Installable PWA; Emergency and quick exit work offline. |
| NFR-6 | Zero hosting cost; stays within the Vercel Hobby and Supabase Free limits at 500 users. |
| NFR-7 | Input validated on the server (Zod); rate limits on posting, replying, reporting and phrase attempts. |
| NFR-8 | Uses the approved design tokens in §8 exactly (light and dark). |

## 7. Out of scope for v1 (stretch, in priority order)

Each is added only once the core is stable, and only with its guardrails:

1. **AI moderation**: a free moderation API sorts the queue; a human always decides.
2. **Supported chat**: only with a verified volunteer or partner, or peer chat after both sides opt in; with block, report and rate limits.
3. **Push notifications**: off by default, neutral wording, nothing on the lock screen that reveals the app.
4. **Image uploads**: EXIF/GPS removed on the server, size caps, reviewed before display.

Also out of scope: machine translation, direct messaging between strangers, native mobile apps, payments.

## 8. Design tokens (approved 2026-12-27)

The palette was revised by the team on the design canvas and replaces the prototype's. It keeps the prototype's primary purples and alert red, and moves to a cleaner white and grey-violet base. Rose and teal are no longer used.

Light values come from the approved mockups. Dark values are derived to keep the same contrast, and are checked during implementation.

| Token | Use | Light | Dark |
|---|---|---|---|
| `--p` | Primary (buttons, active nav, links) | `#8B5BBF` | `#B48BE0` |
| `--pd` | Primary dark (brand, link text, badges) | `#5C3585` | `#D9C2F2` |
| `--p-soft` | Mascot / illustration accent | `#B9A0D6` | `#8D74AC` |
| `--p-softer` | Illustration light accent | `#D8C9EA` | `#4A3A60` |
| `--tint` | Selected nav, avatar ground, featured card | `#EFE9F7` | `#2A2236` |
| `--bg` | Page background | `#FFFFFF` | `#15111B` |
| `--sf` | Panel / input surface | `#F7F5FA` | `#1F1A27` |
| `--chip` | Neutral badge, segmented control track | `#E4E0EA` / `#E8E4EE` | `#2E2838` |
| `--bd` | Divider | `#E5E1EA` | `#332C3D` |
| `--bd-strong` | Button outline, input border | `#CFC9D8` | `#4A4256` |
| `--tx` | Text | `#211A2B` | `#F3F0F7` |
| `--tx-2` | Secondary strong text | `#4A4253` | `#D6D0DE` |
| `--mu` | Muted text | `#675F70` | `#A69DB2` |
| `--switch-off` | Toggle off track | `#8A8194` | `#6A6276` |
| `--al` | Alert / Emergency | `#B3261E` | `#FF8A80` |
| `--gold` | Mascot accent only (Mya's flower) | `#E9B44C` | `#E9B44C` |

**Typography:** Be Vietnam Pro (UI and headings), Playfair Display italic (the "HerVoice" wordmark only), Noto Sans Myanmar (Burmese text).

**Mascots:** direction A, "Portrait friends". Linh has long hair, a lotus clip and an áo dài collar. Mya has a hair bun, a gold flower, thanaka, and a pale violet jacket.
