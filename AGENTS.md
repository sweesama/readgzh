# Project Rules

- Restore WeChat data-math-raw nodes to inert LaTeX text before attribute/tag sanitization and text extraction; preserve delimiters and never allow SVG through for formulas — why: formula source lives in attributes, not visible text.

- Convert WeChat video players into inert original-article links before extraction sanitization; classify video-only bodies before conversion so security filtering cannot erase media context or bypass the existing refund path.

- Keep `.env` tracked in git (never add it to `.gitignore`) — Lovable publish builds read it from the repo; removing it caused a blank published site. It only contains public values.
- Homepage prerender overwrites dist/index.html (the SPA fallback shell); its head tags carry data-rh so Helmet replaces them on other client routes — why: "/" must ship real HTML and canonical to non-JS crawlers.
- Lovable static hosting cannot set a 404 status or `X-Robots-Tag` on HTML. Any path without its own prerendered file (`/s/:slug`, `/a/:id`, unknown URLs) is that homepage shell with HTTP 200. Do not put `noindex` on the shell — it would deindex `/`. New guides must `export const prerenderPages` from `src/pages/guides/` (see `scripts/prerender.tsx`). `/articles` is prerendered with `noindex`. Article-copy `X-Robots-Tag` lives on the `rd` edge function.
- `/rd` defaults to `format=text` (UTF-8 Markdown) for every caller; `?format=html` stays opt-in — why: the gateway serves function HTML as charset-less text/plain (mojibake in browsers, hard for AIs) and the api Worker follows redirects, so UA-based redirects to /s/:slug cannot work.

- `/rd` output format: explicit `?format=` wins, else the API key's `api_keys.default_format` (set in dashboard via api-keys `set_format`), else Markdown — why: users needing HTML shouldn't have to change their URLs.

- Keep quota recovery vendor-neutral and capability-based; never infer a specific host or shared-IP topology from an unverified name or User-Agent — why: clients may run locally, remotely, or behind changing proxies.
- Never accept long-lived API credentials in URLs or encourage pasting them into chat; use credential settings or user-consented OAuth — why: application redaction cannot prevent upstream proxy, browser, or agent logs from leaking them.
- Derive cache identity separately from the original fetch URL, validate all four long-link identifiers, and bound legacy signature candidate queries to 25 rows — why: tracking variation should not hide cache hits, but verification parameters must survive and different articles must not merge.
- Let wechat-reader own extraction/cache-egress quota enforcement for rd and valid single MCP read calls; retain outer MCP limits for discovery, other tools and malformed requests — why: duplicate outer checks consume anonymous allowance twice and block cache hits before lookup.
- Label ReadGZH as the extraction service, not the article author or original publisher — why: tool attribution must preserve source ownership and does not guarantee model citations or search ranking.
- validate_api_key records api_usage only for allowed requests; callers must not refund rejected ones — why: rejected calls used to inflate usage. Billing scenarios live in supabase/tests/billing_scenarios.sql.
- Represent purchased pack expiry as PostgreSQL infinity and normalize it on insert; retain finite reward expiry and refund consumption — why: old payment writers must not reintroduce expiry or revive refunded credits.
- Workflow templates accept user-submitted URLs and keep credentials in n8n credential storage; stop on extraction or destination API errors — why: no automatic account monitoring, leaked keys or error-text archives.
- Keep recurring annual checkout distinct from the manually fulfilled one-time annual-card contact option — why: subscription checkout must never be described as non-renewing.
- articles-api returns 401 invalid_api_key when a Bearer key is supplied but not recognised, never the anonymous IP quota — why: silent fallback produced misleading anonymous 429s.
- Keep cron.job_run_details trimmed by the daily purge-cron-history job (7-day retention) — why: unbounded run history filled 6.7 GB of disk.
- Dashboard quick start verifies a key with the zero-cost articles-api request before reading, and builds requests/snippets in src/lib/quickstart.ts with the key only in the Authorization header — why: cached /rd reads return 200 without checking the key, so a read alone cannot prove a key works.
