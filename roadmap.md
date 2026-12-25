# Agent channel improvements

# Homepage headline and owner article example

- [x] Keep the headline's Chinese phrase together on desktop and mobile — checked at 320, 390, 768, 1119 and 1280px without horizontal overflow.
- [x] Replace public examples and verification prompts with the owner's cached article, keeping historical pricing clearly separated from current rules.
- [x] Check responsive presentation, prompt copying, sample API response (200), all 92 tests and production prerendered output.
- [ ] Release updated pages — waits for the owner to Publish.
- [ ] Confirm Dot's actual MCP connection — waits for the owner's client credits to renew; generic initialize currently returns 200.

# Formula feedback

- [x] Restore inline/block WeChat formula source before sanitization; 10 regression tests and the production Deno DOM extraction/Markdown fixture passed. The user's original article URL was not provided, and already-stripped cached formulas cannot be reconstructed automatically.
- [x] Deploy the reader, verify a live cached Markdown read, and send the approved short reply to the formula feedback.
- [x] Resume conversion review after the formula fix.

- [x] Complete an evidence-based platform review and correct unsupported claims.
- [x] Add vendor-neutral quota guidance without exposing credentials or changing allowances.
- [x] Preserve article authorship while adding an unobtrusive extraction-service attribution.
- [x] Improve cache matching without removing fetch-time verification parameters or weakening protection.
- [x] Run regression tests, deploy rd/reader/public MCP and verify real API flows.
- [x] Native OAuth MCP source update in production — user confirmed Publish.
- [ ] In-host authorization/refresh acceptance — blocked on access to the relevant Agent platform accounts; documentation is not an end-to-end integration test.

# Permanent packs and workflow rollout

- [x] Make purchased credit packs permanent, preserving reward expiration and refund revocation; test live billing.
- [x] Update dashboard/billing/pricing and expose an honest one-time annual-card contact option.
- [x] Add downloadable n8n submitted-links-to-Feishu template and prerendered guide.
- [x] Verify responsive UI, template logic and real extraction; document external credential blockers.
- [ ] Verify n8n import and real Feishu record write — blocked on access to an authorized n8n/Feishu environment.
- [x] Release updated pricing/dashboard/guide to the live website — user confirmed Publish.

# Permanent packs announcement

- [x] Add accurate permanent-pack, one-time annual-card and submitted-links workflow announcements to 新鲜事.
- [x] Clarify purchased-pack validity and unchanged reward/quota rules in developer docs.
- [x] Verify the announcement and docs in the preview and run relevant regression tests (11 tests passed; desktop/mobile and links verified).

# Sign-up and activation conversion

- [x] Dashboard quick start: in-page key test (key verified first, then article read) and copy-ready Cursor/MCP, n8n-Feishu, Python and curl setup; checked signed in on desktop and mobile widths.
- [x] Homepage anonymous limit: centered sign-up dialog replaces the corner toast; checked with a simulated limit response.
- [ ] Release to the live site — needs the owner to Publish.
- [ ] Review results after ~2 weeks (share of new keys with a first call; sign-ups from the limit dialog) before starting the paid top-up prompt step.
