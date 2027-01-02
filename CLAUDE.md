# HerVoice

An anonymous, trilingual (EN / VI / MY) support app for women and LGBTQ+ people in Vietnam, including Myanmar migrants. It is built for a national business competition: about 100–500 demo users, zero hosting cost, and a production-shaped architecture.

@AGENTS.md

## Read first

| Doc | What it holds |
|---|---|
| [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | Numbered requirements (ID-1, SS-3, MOD-7…), approved design tokens (§8) |
| [docs/PLAN.md](docs/PLAN.md) | 5-day schedule, milestones, risks |
| [docs/DESIGN.md](docs/DESIGN.md) | Architecture, data model, RLS policy table, flows, routes |
| [prototype/index.html](prototype/index.html) | Original single-file prototype (reference only) |

## Stack

- Next.js 16 (App Router, TypeScript): **read `node_modules/next/dist/docs/` before using an API**. `middleware` is now `proxy.ts`. Cache Components is deliberately off (`next.config.ts`).
- Supabase: Postgres with Row Level Security, Auth. Migrations are in `supabase/migrations/`.
- Tailwind CSS v4: tokens are CSS variables in `app/globals.css`, exposed as `bg-p`, `text-mu`, etc.
- next-intl: the locale comes from the `hv_locale` cookie, with no URL prefix. Strings are in `messages/{en,vi,my}.json`.
- Vitest (unit), Playwright (e2e, Day 5), GitHub Actions CI.
- Hosting: Vercel Hobby + Supabase Free.

## Commands

```bash
npm run dev         # local dev server on :3000
npm test            # unit tests (Vitest)
npm run test:rls    # database security tests against the linked Supabase project (needs .env.local)
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm run build       # production build
npx supabase db push --remote  # apply migrations to the linked Supabase project
npm run db:types    # regenerate lib/supabase/database.types.ts after a migration
npm run staff:create -- <email> <moderator|admin>  # create a staff login (first admin); prints a one-time password
npm run db:seed     # add or refresh the community posts, guides and services (scripts/seed/); -- --remove takes them out
```

## Rules for working in this repo

1. **The database is the security boundary.** Every access rule lives in RLS policies, triggers or `SECURITY DEFINER` functions. Never rely on hiding a button.
2. **No secrets in client code.** Only `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` may be public. `SUPABASE_SECRET_KEY` and `PHRASE_PEPPER` are server-only (`import "server-only"`).
3. **No personal data.** Members have an alias and a hashed recovery phrase only. No email, phone, IP or location in app tables.
4. **No sensitive data on the device.** Preferences go in httpOnly cookies, never `localStorage` (SAFE-3).
5. **Every staff action is audited** in the same transaction (DESIGN §5).
6. **Three languages, always.** Add every new string to all of `messages/en.json`, `vi.json` and `my.json`. A unit test fails if the keys differ.
7. Validate all input on the server with Zod. Use React's escaping, and never `dangerouslySetInnerHTML`.
8. Keep the CSP strict (`lib/csp.ts`). Add no third-party scripts or trackers.

## Security model

<!-- Expanded on Day 5 for the competition; keep it accurate as features land. -->

| Threat | Control | Where |
|---|---|---|
| Identifying users after a data leak | No personal data collected; recovery phrase stored as bcrypt plus a peppered HMAC | DESIGN §2 |
| Reading or changing others' data | RLS on every table, deny by default | `supabase/migrations/` |
| Script injection (XSS) | React escaping + nonce-based CSP with `strict-dynamic` | `proxy.ts`, `lib/csp.ts` |
| Clickjacking, sniffing, referrer leaks | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy: no-referrer`, HSTS | `next.config.ts` |
| CSRF | Server Actions (origin check) + `SameSite=Lax` cookies | `app/actions/` |
| Abuser seeing the app on the phone | Quick exit via `location.replace` (button, Esc×2, shake); tab disguise; auto-lock screen; neutral "Notes" PWA icon by default; settings only in httpOnly cookies | `lib/quick-exit.ts`, `lib/device.ts`, `components/AutoLock.tsx` |
| Keeping data longer than needed | Nightly `pg_cron` purge: removed posts after 30 days, inactive members and audit logs after 12 months; members can delete their account | `purge_expired()`, `delete_account()` |
| Vulnerable dependencies | `npm audit` in CI; Dependabot | `.github/` |

## Maintenance

<!-- Expanded on Day 5. -->

- **Keep Supabase awake:** free projects pause after about a week with no activity. A scheduled GitHub Action pings it (added Day 5).
- **Retention job:** `pg_cron` runs `purge_expired()` nightly at 03:00 ICT and logs a `system_purge` row in the audit log. To check it, look for that row in `/staff/audit`.
- **Offline page:** `public/sw.js` caches only `/offline`. If emergency numbers change in `lib/emergency.ts`, bump `CACHE` in `sw.js` so phones fetch the new page.
- **Schema changes:** only through new files in `supabase/migrations/`, never by editing the dashboard by hand.
- **Content:** admins edit Support Hub and Learn in `/staff` (Day 3). No deploy is needed.
- **Path to a real pilot:**
  - Recovery phrase goes from 4 to 5 words.
  - A DPIA under Decree 13/2023.
  - Verified partner NGOs.
  - A moderator rota with response times.
  - Paid tiers once there is commercial use.
