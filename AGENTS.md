# Rules for anyone (or any AI tool) changing this repo

This repo runs FewerScreen's live client pages:
- `site/desk/`: the Sales Desk (CRM) that clients use, at desk.fewerscreen.com. `site/desk/tv/` is the office TV board.
- `site/` (everything else): the FewerScreen Home Quotes homeowner pages, at quotes.fewerscreen.com.
- `src/worker.js`: sends each address to the right folder.
- `supabase/`: database rules and the desk-account function.

Every push to `main` goes live right away (Cloudflare). So:

1. **Never push to `main`.** Work on a branch (for example `gemini/<task>` or `claude/<task>`) and open a pull request. Rob pastes the link into his Claude project, and it is reviewed there before merging.
2. **No AI branding anywhere a client can see it.** No Claude, Anthropic, Gemini, OpenAI, "AI-powered" and so on, in pages, titles, comments shipped to the browser, or file names. "We sell results, not AI."
3. **Never put Rob's home address on any page.**
4. **Free tools and hosting only** unless Rob says otherwise.
5. **Don't touch database tables that don't start with `desk_`, `quote_leads` or `fs_`.** Others belong to a different app. Don't delete data.
6. Keep changes small and organized. Ask before adding new features; show a plan first.
