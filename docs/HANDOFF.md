# Handoff — pilot implementation

> **Product research update, 2026-12-11:** start with [the discovery research brief](AIPASSPORT_DISCOVERY_RESEARCH_BRIEF_VI.md). The founder clarified that discovery through queries without the business name is the core objective. This handoff describes the earlier pilot implementation; its scope and next steps do not establish the new product's effectiveness or approve a hosting migration.

Scope: PR #6, `docs/product-direction-vi.md`. Code PR: https://github.com/batman-begun/ai_pass_port/pull/7.

## Done

Client Phiếu soi first, manual insufficient-source and explicit fixture modes, safe live review contract, location confirmation, profile editing, owner preview/consent, approval snapshots and two outputs. Draft local opt-in with 30-day retention/deletion/resume. Public export, manifest, allowlisted app-shell SW and install guidance. Concierge route configuration with honest no-delivery state when absent.

The code does not implement a Sites backend, live evidence collection, authenticated owner verification, server analytics or GBP publish. Outputs are drafts for owner/authorized ops.

## Verification

Local: syntax check, 24 tests (including full DOM flow and SW cache boundaries), build and diff-check passed. Source references/build artifacts checked. Device install/update/layout not verified. PR initial Vercel check failed; output directory config added for the subsequent preview. See PR checks for latest host status.

## Manual concierge pilot log

Store operator records in the restricted ops system chosen for the pilot, not this public repository. Suggested columns:

| Record        | Fields                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| Business      | operator reference, business/branch, permission holder                                                     |
| Funnel        | reviewed slip at, approved profile at, paid yes/no and date                                                |
| Second output | used yes/no, reason skipped, channel/output actually used                                                  |
| Work time     | intake minutes, evidence minutes, owner corrections minutes, GBP update minutes, Passport delivery minutes |
| Publication   | generated, owner approved, published with permission, verified retrieval (separate statuses)               |

No customer PII/payment records should be committed here. Five paying businesses is the demand signal in the approved brief; no automated measurement is claimed.

## Next

Await lead review of the codebase; then prepare deployment on ChatGPT Sites as specified in PR #6. Start with `docs/pilot-implementation-vi.md`: adapt to supported Sites starter/runtime, implement `/api/mirror` review contract and durable authorized data, configure live source/model credentials and concierge route, then run device/source acceptance before domain cutover. Benchmarking and payment automation stay after the core pilot.
