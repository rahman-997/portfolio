# Release review — V46 verified baseline / V47 proposed guard

**Status: review only; production NO-GO.** No deployment or merge is authorized by this document.

## Verified baseline (6 December 2026)

- V46 exact head `f66d41f572e5cefbacb0b9f9237e5ebb8a22fc4e`, PR #85, synthetic PR merge `28b70b81efe1d6df227458b540040dbdf6dee044`.
- All nine push/PR workflows passed. [CI](https://github.com/rahman-997/portfolio/actions/runs/47697787043): 43 contract tests, 3 raster tests, 122 exact HTTP payloads, 9 page routes, npm audit zero reported vulnerabilities.
- [Lighthouse](https://github.com/rahman-997/portfolio/actions/runs/47697786944): all six lab scenarios accessibility, SEO, best practices 100, CLS 0. Compressed performance 96/96/96, LCP 2685/2681/2687 ms.
- Review-only static candidate: [exact PR artifact](https://github.com/rahman-997/portfolio/actions/runs/47697787043/artifacts/16007940807), expiry 2026-12-13 20:28:37 UTC. Not a deploy authorization.

## V47 proposed safeguards

- Compare combined HTML + referenced JavaScript gzip sizes with V46: EN 225375, AR 227677, TR 226627 bytes. Fail above 5% growth per locale, fail on missing/duplicate/inconsistent measurements. Local gzip estimates, including legacy referenced scripts; not complete transfer/field metrics.
- Warn on compressed LCP above 2500ms or performance below 90. Keep existing uncompressed targets, accessibility/SEO/best-practices/CLS gates. Invalid metrics fail closed. The 5% allowance is a proposed engineering threshold, not user approval.
- Do not claim V47 speed gains: no runtime changes. Fresh CI and candidate review required.

## Owner acceptance — pending

- [ ] Inspect current candidate at desktop, tablet and mobile widths; confirm branding, project claims, social links, screenshots, localized copy.
- [ ] Verify Android, iOS/Safari and tablet physical-device behavior; keyboard, zoom, theme, RTL, navigation, project filtering, lightbox and downloads.
- [ ] Verify availability labels and demo links against current evidence; do not claim development projects are production-ready.
- [ ] Authorize a production change explicitly before any merge or deployment.
- [ ] Correct and verify missing production X-Frame-Options, Referrer-Policy, Cross-Origin-Opener-Policy, Cross-Origin-Resource-Policy on all nine HTML routes.
- [ ] Verify live deploy marker matches authorized release SHA, run production smoke and published browser QA. Confirm rollback path and previous exact revision. No final GO unless evidence is retained.

No paid tools, new hosting, dependency additions, DNS or billing changes. Maintain the verified V46 baseline until the next candidate passes.
