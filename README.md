# Metals Sales Desk (desk.fewerscreen.com)

Broker CRM for a metals freight desk: companies, pipeline, quotes, loads with carrier costs, follow-ups, team chat.
Plain HTML, CSS and JavaScript, no build step. Data lives in Supabase project `yxpjitdqqodfyqxvwglv`.

- `site/`: what Cloudflare serves. `index.html` (markup + CSS) loads `supabase.js` (pinned supabase-js), `demo.js`, then `app.js`.
  `_headers` sets CSP and the other security headers (scripts must stay in files: `script-src 'self'`); `_redirects` sends the
  old `/desk/` address to `/`.
- `supabase/`: schema and migrations (`desk-schema.sql`, `approvals-v2.sql`, `team-chat.sql`, `security-2026-12-13.sql`) and the
  `desk-account` edge function (sign-in setup codes; CORS only for https://desk.fewerscreen.com, plus `DESK_EXTRA_ORIGINS`).
- `collin-home-quotes/`: the old Collin Home Quotes homeowner site (with its own README). Moved out of `site/` on Dec 13, 2026,
  so it is no longer served from this domain. Kept here only as source.

## Live demo (no login)

"Launch live demo" on the sign-in screen (or `/?demo`) runs the whole app on a fictional brokerage from `demo.js`: an in-memory
stand-in for the Supabase client, so nothing is read from or written to the database. Edits stay in that browser tab and reset on
reload; "Exit demo" returns to sign-in.

## Money: one source of truth

Revenue and gross margin everywhere (dashboard, leaderboard, pipeline, gauges, Loads page) come from `desk_loads`: revenue = rate of
booked + delivered loads, margin = rate − carrier cost on loads that have a carrier cost. The "deal value" on a logged touch is a note,
not revenue. Loads are edited in place (Edit on the Loads page or a company's Loads tab): rate, carrier linehaul, accessorials, pickup,
status. Reps edit their own open loads; delivered, lost and cancelled loads are operations-only (enforced by RLS).

## Hosting

Cloudflare Workers (static assets), worker `sales-leads`. `wrangler.jsonc` serves `./site`. Every push to `main` goes live.
Local check: `npx wrangler dev`.
