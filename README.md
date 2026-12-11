# FewerScreen client pages

Read CLAUDE.md (same as GEMINI.md and AGENTS.md) before changing anything.

## FewerScreen Home Quotes

Quote-request website for Collin County homeowners who need heating and AC, plumbing or electrical work. Each request is saved to Supabase (table `quote_leads`) and sold to up to 3 local shops.

- `site/`: the website (plain HTML, CSS and JavaScript, no build step)
- `supabase/`: the SQL used to create the leads table

## Hosting

Cloudflare Workers (static assets), connected to this repo. `wrangler.jsonc` tells Cloudflare to serve the `site` folder, with `src/worker.js` choosing the folder by address (desk.fewerscreen.com, quotes.fewerscreen.com); deploy command `npx wrangler deploy`, no build command. Every push to `main` goes live automatically.

## Before sharing with homeowners

Contact email on the site: northdfwhomequotes@gmail.com. No mailing address yet (needed before sending cold emails).
