# HerVoice: Project Plan

Version 1.0 · 2026-12-27 · Target: demo-ready by **Day 5 (2027-01-01)**

The requirement IDs below refer to [REQUIREMENTS.md](REQUIREMENTS.md).

## 1. Process

We follow the standard phases. Each phase ends at a **gate** where the team signs off before the next one starts.

| Phase | Output | Gate |
|---|---|---|
| 1. Requirements | `docs/REQUIREMENTS.md` | ✅ Approved 2026-12-27 |
| 2. Plan | This document | Team approves |
| 3. Design | `docs/DESIGN.md`: architecture, data model, RLS policies, screen mockups (artifact) | Team reviews the mockups |
| 4. Implementation | Next.js app in `app/`, Supabase migrations in `supabase/` | Each milestone runs end to end |
| 5. Testing | Unit, integration (RLS), end-to-end and accessibility tests in CI | CI green, manual test checklist passed |
| 6. Deployment | Live on Vercel + Supabase; `CLAUDE.md` covering security and maintenance | Demo rehearsal passed |

## 2. Schedule

Every milestone ends with something that **runs and could be demoed**, so a slow day cuts scope rather than breaking the demo.

### Day 1 (Dec 27): Design + foundation
- Design proposal: architecture, data model, RLS policy table, mockups of the key screens. **→ Team review.**
- After approval: scaffold Next.js + TypeScript + Tailwind with the palette tokens, next-intl (en/vi/my), and lint/format/test tooling.
- Create the Supabase project; first migration: tables, enums, RLS enabled on everything.
- GitHub Actions CI: lint, type-check, unit tests.

**Milestone M1:** an empty app shell (header, nav, three languages, light/dark mode) deployed to Vercel.

### Day 2 (Dec 28): Identity + SafeSpace
- ID-1…4: alias and recovery phrase creation and restore (Supabase anonymous auth plus a hashed phrase).
- SS-1…8: feed, filters, composer, replies, reports, delete own content.
- MOD-1, MOD-2: trust levels and auto-hide in the database (triggers and RLS, not just UI).
- RLS integration tests: a member can't read others' pending items, can't approve, etc.

**Milestone M2:** a member can post; it shows "Waiting for review"; only staff can see it.

### Day 3 (Dec 29): Moderation + staff
- ID-5: staff login, with TOTP 2FA for admins.
- MOD-3…8: moderator dashboard, actions, strikes, appeals, urgent flag, audit log.
- Admin panel for HUB and LRN content (trilingual forms).

**Milestone M3:** the full live-approval demo loop works: judge's phone → moderator laptop → post appears.

### Day 4 (Dec 30): Hub, Learn, Me, safety, info pages
- HUB-1…5, LRN-1…3: lists, search, filters, saving.
- ME-1…3: Me page, settings, account deletion.
- EM-1…3, SAFE-1…6: Emergency sheet, quick exit, disguise, auto-lock, PWA with offline Emergency.
- INFO-1…4: About, Privacy & Safety, Guidelines.
- DATA-3: scheduled purge job (Supabase `pg_cron`, free).

**Milestone M4:** every v1 requirement is implemented.

### Day 5 (Dec 31 → Jan 1): Test, harden, deploy, rehearse
- Playwright end-to-end tests of the critical paths: signup → post → approve → visible; report → auto-hide; quick exit; delete account.
- Accessibility check (axe) plus manual contrast check; Lighthouse performance check on mobile.
- DEMO-1…4: seed and reset scripts, Demo banner, demo moderator account.
- `CLAUDE.md`: architecture, security model, maintenance runbook, scaling and pilot path.
- Production deploy, keep-alive ping for Supabase, QR code, **full demo rehearsal**.

**Milestone M5:** demo-ready.

### Stretch (only after M5, in order)
1. AI moderation triage
2. Supported chat
3. Push notifications
4. Image uploads

## 3. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The 5-day schedule slips | Medium | High | Demo-ready milestone each day; cut stretch work first, never core safety. |
| RLS policy mistakes leak pending or deleted content | Medium | High | Write RLS tests before the UI; deny by default; review the policy table in Design. |
| Supabase free project pauses before demo day | High | High | Scheduled keep-alive ping (GitHub Actions cron); check the day before. |
| Burmese text renders badly on some Android phones | Medium | Medium | Noto Sans Myanmar web font; test on a real Android phone on Day 4. |
| Anonymous auth abuse (spam aliases) | Low (demo) | Medium | Rate limits per IP at the edge (not stored), CAPTCHA option documented for the pilot. |
| A real person in danger uses the demo | Low | High | Demo banner, prominent Emergency button, urgent-disclosure flag, honest disclaimers. |
| Free-tier limits change | Low | Medium | Check current limits during Design; record them in CLAUDE.md. |

## 4. Definition of done (per feature)

- Meets its requirement IDs
- Works in en/vi/my, light and dark, mobile and desktop
- Server-side validation and RLS cover it, plus a test
- Keyboard and screen-reader accessible
- No secrets in client code; no new third-party scripts

## 5. Repository layout (planned)

```
app/            Next.js App Router (public, member, staff routes)
components/     UI components
lib/            Supabase clients, validation (Zod), i18n, utilities
messages/       en.json, vi.json, my.json (UI strings)
supabase/       migrations/, seed.sql, policies tested in tests/rls
tests/          unit/, rls/, e2e/
docs/           REQUIREMENTS.md, PLAN.md, DESIGN.md
prototype/      index.html (original prototype, kept for reference)
CLAUDE.md       Architecture, security model, maintenance runbook
```
