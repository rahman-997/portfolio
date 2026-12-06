# V17 — Export regression repair

V16: lint, typecheck, production build, security, browser QA and Lighthouse passed; Portfolio CI failed at the static export check because it expected the former click handler. Updated the contract to require the new guarded user selection handler and initial non-animated state. Existing browser behavioral assertions and reduced-motion checks remain unchanged. Dependency audit was skipped after the failed export step and requires a fresh complete CI run. No logo change, no production edits or merge.
