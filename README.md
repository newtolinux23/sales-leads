# FewerScreen Sales Desk (`desk.fewerscreen.com`)

Read `CLAUDE.md` (same as `GEMINI.md` and `AGENTS.md`) before changing anything.

Broker CRM for a metals freight desk: companies, pipeline, quotes with rate check, loads with carrier costs & scorecards, follow-ups, team chat, and an office TV board. Plain HTML, CSS and JavaScript, no build step. Data lives in Supabase project `yxpjitdqqodfyqxvwglv`.

- `site/`: what Cloudflare serves at `/`. `index.html` (markup + CSS) loads `supabase.js` (pinned supabase-js), `demo.js`, then `charts.js` (dashboard charts, no library) and `app.js`. `site/tv/` is the office TV board (`index.html` + `tv.js`). `_headers` sets strict `script-src 'self'` CSP and security headers (keep all scripts in external files — no inline `<script>` or `on*=` attributes); `_redirects` and `src/worker.js` redirect legacy `/desk/` and `/desk/tv/` addresses to `/` and `/tv/`.
- `src/worker.js`: Cloudflare Worker entrypoint handling legacy `/desk/*` redirects and delegating static assets to `env.ASSETS`.
- `supabase/`: schema and migrations (`desk-schema.sql`, `approvals-v2.sql`, `team-chat.sql`, `carriers.sql`, `tv-board.sql`, `security-2026-12-13.sql`, `booked-date-2026-12-23.sql`) and the `desk-account` edge function (sign-in setup codes with 72h TTL; CORS locked to `https://desk.fewerscreen.com` plus `DESK_EXTRA_ORIGINS`).
- `collin-home-quotes/`: the old homeowner quote site (with its own README). Moved out of `site/` on Dec 13, 2026, so it is no longer served from this domain. Kept here only as source.

## Live demo (no login)

"Launch live demo" on the sign-in screen (or `/?demo`) runs the whole app on a fictional brokerage from `demo.js`: an in-memory stand-in for the Supabase client, so nothing is read from or written to the database. Edits stay in that browser tab and reset on reload; "Exit demo" returns to sign-in.

## Money: one source of truth

Revenue and gross margin everywhere (dashboard, leaderboard, pipeline, compact Home tiles, Loads page) come from `desk_loads`: revenue = rate of booked + delivered loads, margin = rate − carrier cost on loads that have a carrier cost. Booked revenue counts on the day the load was booked (`booked_at`, set by the database), not the day it was quoted. The "deal value" on a logged touch is a note, not revenue. Loads are edited in place (Edit on the Loads page or a company's Loads tab): rate, carrier linehaul, accessorials, pickup, status. Reps edit their own open loads; delivered, lost and cancelled loads are operations-only (enforced by RLS).

## Hosting

Cloudflare Workers (static assets), worker `sales-leads`, bound to `desk.fewerscreen.com` in `wrangler.jsonc` with PR previews enabled. Every push to `main` goes live automatically.
Local check: `npx wrangler dev`.
