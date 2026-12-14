# Agent channel improvements

# Formula feedback

- [x] Restore inline/block WeChat formula source before sanitization; 10 regression tests and the production Deno DOM extraction/Markdown fixture passed. The user's original article URL was not provided, and already-stripped cached formulas cannot be reconstructed automatically.
- [x] Deploy the reader, verify a live cached Markdown read, and send the approved short reply to the formula feedback.
- [ ] Resume conversion review after the formula fix — deferred at the owner's request.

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
