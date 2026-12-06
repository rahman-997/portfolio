# V11 — Deep-link recovery and social editorial copy

Review-only. A known public project URL fragment hidden by active catalog filters now shows a localized recovery action. Filters are never reset automatically; the visitor chooses whether to clear them. Recovery focuses and scrolls to the actual project, and ignores unknown fragments. No new dependencies, telemetry or public routes. Existing index, search, source allowlist and no-JS default links remain intact.

New browser regression test covers hidden deep link, preservation of active query, recovery and focus restoration. Full CI results must be checked against this commit before approval.

Instagram bio drafts, three pinned-post captions and a seven-day editorial calendar are in docs/brand-v11/INSTAGRAM_COPY.md. Text is proposed, not published. No production changes or main merge.