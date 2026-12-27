# Hireflow frontend

Next.js (App Router) application for Hireflow. See the repository root
[README.md](../README.md) for a project overview and
[docs/ENGINEERING.md](../docs/ENGINEERING.md) for the full technical
reference, including local development, environment variables, and the
Render + Neon + Vercel production deployment.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm test
npm run lint
npm run build
```

`npm test` runs the Vitest suite (jsdom and Testing Library). Tests sit next to
the code they cover as `*.test.ts` or `*.test.tsx`; shared helpers are in
`src/test/`.

## Themes

- Every color is a token in `src/app/globals.css`, written as one
  `light-dark(light, dark)` pair. Components use the token classes
  (`bg-surface`, `text-text-muted`, `bg-stage-offer-fill`) and never Tailwind
  palette classes or hex values; `src/lib/colorUsage.test.ts` enforces this.
- `src/app/globals.test.ts` checks the contrast of the text and background
  pairs in both themes. Add new pairs there.
- The site follows the system theme until someone uses the header button. The
  choice is stored in `localStorage` under `hireflow-theme` and set as
  `data-theme` on `<html>` by an inline script before the first paint.
- Stage colors come from `src/lib/stageStyles.ts`.

## Motion

Shared timings are in `src/lib/motion.ts`. With "reduce motion" on, nothing
slides, scales or loops.

## Candidate board

- Owners and recruiters can drag a card to another column with a mouse or pen, in a
  window at least 1024 px wide.
  Touch, keyboard and screen reader users move candidates with the dropdown on
  each card. Interviewers see a read-only board.
- A moved card changes column at once. If the save fails, only that card goes
  back and a message explains why. The API stays the authority on permissions.
- The logic is in `src/lib/board.ts` and `src/lib/useCandidateBoard.ts`; the
  components are in `src/components/board/`.

## SEO and indexing scope

- Only the localized marketing landing pages (`/en`, `/es`) are indexable and
  listed in `/sitemap.xml`. Everything else — login, registration, the
  dashboard, `/workspaces/**`, and `/invitations/[token]` — emits explicit
  `noindex, nofollow` metadata and is disallowed in `/robots.txt`. Robots
  exclusion is a crawler courtesy only; it is never a substitute for backend
  authorization.
- Absolute SEO URLs (canonical links, sitemap/robots entries, social preview
  images) are built from the `SITE_URL` environment variable — the public
  frontend origin, not the API host or the Render proxy target. See
  `.env.example` and docs/ENGINEERING.md for the Production configuration
  contract.
