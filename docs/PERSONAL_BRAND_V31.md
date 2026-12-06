# V31 — Review artifact trigger correction

V30 exact head 8c5ef928bb4a443077d5e6836746c89b92c5257d passed CI 47211622087, browser 47211622091, security 47211622146 and Lighthouse 47211622356. The CI event was pull_request; both review artifact steps were skipped, so no static review ZIP exists for V30.

V31 extends the two existing review-only packaging steps to same-repository pull requests from the exact personal-brand branch. Cross-repository forks are excluded. The existing build commit marker and inventory both use GITHUB_SHA (PR merge SHA where applicable). A PR artifact therefore identifies the tested merge snapshot, not necessarily the head commit. Workflow permissions remain contents: read. No deployment, published delivery observation, secrets or paid services added. Verify the next run's step conclusions, manifest commit, and artifact existence before delivery. Owner approval, actual device review and production delivery remain open.
