# V36 — Release hardening (review only)

Base: V35 `01236558025ca1e7d591cdf56c52ab6d41d37a42`. Selectively reconcile release safeguards from #68 (086ac99), superseding duplicated proposals in #65 for this candidate; neither historical draft is closed. Preserve V35 UI, tests, trilingual review artifacts and #1D1D1D theme contract. CI fails closed on audit outages, publishes verified static output rather than broad source, and performs read-only delivery observation on release-fix pushes. Netlify is manual main-only and requires explicit authorization plus exact-revision quality evidence. No workflow dispatch or production change is authorized.

Fresh CI, browser, security and Lighthouse evidence required. Actual Render headers, physical device acceptance, owner visual/content review, release approval and production performance remain open. No paid services. Historical review guides describe older branches; use this branch for V36.
