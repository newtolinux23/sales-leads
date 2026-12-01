# Collin Home Quotes

Quote-request website for Collin County homeowners who need heating and AC, plumbing or electrical work. Each request is saved to Supabase (table `quote_leads`) and sold to up to 3 local shops.

- `site/`: the website (plain HTML, CSS and JavaScript, no build step)
- `supabase/`: the SQL used to create the leads table

## Hosting

Cloudflare Pages, connected to this repo. Settings: framework preset **None**, build command empty, build output directory **site**. Every push to `main` goes live automatically.

## Before sharing with homeowners

Replace `[YOUR EMAIL]`, `[YOUR MAILING ADDRESS]`, `[YOUR LEGAL NAME OR BUSINESS NAME]` and `[DATE]` in the pages.
