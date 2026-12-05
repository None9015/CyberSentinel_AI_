# v1.7.0 — online reputation option

- Add opt-in fixed-source community hostname download and local exact-hostname matching.
- Add optional PhishTank exact URL sync CLI with bounds and atomic snapshot replacement.
- Public user-content URLs remain unverified even on a familiar brand host.
- Distinguish exact URL reports from hostname reports; no double counting.
- Rebuild standalone offline and online editions and GitHub Pages bundle.
- 540 automated tests pass; real network access remains unverified.

# v1.6.0 — Reputation-aware rating
- `src/engine/reputation.js`, `src/config/reputation-data.js`, `tools/import-reputation.js`: local exact-URL hash lookup and authorized feed import, empty default snapshot.
- `src/engine/urlDetector.js`, `messageDetector.js`, `analyzer.js`, `src/utils/urls.js`, `src/config/rules.js`: uncertainty, public hosted sensitive paths, contextual verification demands, full URL fragments and 100-point reported-list matches.
- `public/index.html`, `website.js`, `styles.css`, `hindi.js`: local file import, clear unverified status, evidence, safety card and bilingual labels.
- `tools/build-offline.js`, standalone HTML, `docs/index.html`, package/version metadata: rebuilt consistently; no npm dependencies.
- `tests/reputation.test.js`, existing test expectations, browser scoring checks: 523 passing tests, 32 new tests; desktop, mobile, Pages bundle browser checks passed. Real external feed unavailable and not bundled. Previous version retained separately.

# v1.5.0 — Risk-rating reliability

- Added four configurable indicators: `COERCIVE_ACTION`, `COMBO_DELIVERY_LINK`, `URL_DOMAIN_IN_SUBDOMAIN`, `URL_REDIRECT_RISK`.
- Corrected direct credential disclosure, legitimate self-service, Hindi negation, contradictory requests, service threats, recruitment fees, redelivery and brand/URL heuristics; increased misleading URL-authority weight to 40.
- Score each link in its own message context, retain strongest score, preserve all per-link findings; prevent unrelated weak signals from stacking.
- Rebuilt both offline and hosted HTML; synchronized 54-indicator count and 1.5.0 metadata.
- 491/491 tests passed; curated 57-case regression audit improved from 22 to 57 in-band results. See SCORE-AUDIT.md. No real-world accuracy guarantee.

# v1.4.1 — Reliability and security hardening

- Fixed pasted URL separators, plain-word auto classification, bare IP extraction, fullwidth DNS dots and pasted URL punctuation.
- Fixed mixed trusted/unverified URL context scoring.
- Reject ambiguous UPI currency, duplicate amounts, invalid recipient formatting, nonpositive amounts and unexpected paths/fragments.
- Validate control characters in folded email headers.
- Abort stale analysis and explanation requests; preserve trusted static heading styling across language changes.
- Rebuild both offline aliases and GitHub Pages output; synchronize version metadata.
- 429/429 tests passing, including 33 new regressions. See BUGFIX-REPORT.md.

# v1.4 — Threat Watch & Aurora

- `public/index.html`, `public/styles.css`: About and Compliance views, Threat Watch page, navigation, headline strip and CSS-only aurora with reduced-motion support.
- `public/intel.js`, `public/live-intel.js`: dated official India advisory snapshot, safe catalog normalization, consent-based fixed-URL feed, manual and timed refresh, failure/paused states, navigation and headline controls.
- `src/app.js`: serve the two new modules and permit only the fixed public feed path in the existing strict server CSP. Analyzer endpoints and engine unchanged.
- `tools/build-offline.js`, `docs/index.html`, `OPEN-CYBER-SENTINEL.html`, `OPEN-SCAMSHIELD.html`: build distinct hosted and offline editions; standalone has no network permission.
- `tests/intel.test.js`, `tests/pages.test.js`, `tests/qr.test.js`: eleven additional tests and updated static-build assertions; 396/396 pass.
- README, demo script and startup notes updated. No npm dependencies introduced. Browser and live-network limitations documented.

# Cyber Sentinel AI v1.3.0 — scoring and email analysis

- Rebranded the site, family cards, launchers, package, docs and GitHub Pages entry point.
- Scoring audit: stronger correlated account/credential/payment/brand signals, better benign OTP and payment handling, matched-brand bonus safeguards, and transparent uncertainty for shortened URLs. 52 score-regression examples plus four consistency tests.
- `src/engine/emailDetector.js`: bounded local header parser, canonical authentication results, From/Reply-To checks, ten rules. `src/engine/analyzer.js`, `src/app.js`, `src/index.js`: `email` input and `/api/analyze/email`.
- `src/config/rules.js`, `public/hindi.js`, `public/website.js`, `public/index.html`, `public/styles.css`: 50 indicators, email mode, authentication report, help and sample, Hindi labels and existing result features.
- `tools/build-offline.js`: includes email analyzer and regenerates hash-protected standalone and Pages bundles. No added npm dependencies.
- `tests/email.test.js`: 35 tests for email parsing, status interpretation, privacy, risk scoring, input validation, API and browser/server parity. 385/385 overall. Isolated Chromium desktop/mobile UI tests passed; no hosted deployment or Windows launcher verification.
- No claim of statistically measured accuracy or cryptographic authentication. The tests cover designed synthetic examples only.

## Historical releases (earlier test counts and scores refer to those versions)

## QR verifier release

- `public/qr.js`: native-browser-compatible local QR fallback, strict integrity checks, content classification, synthetic demo matrix.
- `public/index.html`, `public/styles.css`, `public/website.js`: QR upload, sample button, automatic URL/text analysis, separate UPI cautions, responsive UI and Hindi labels.
- `src/app.js`: allowlisted QR script route; no new network or camera permission.
- `tools/build-offline.js`, `OPEN-CYBER-SENTINEL.html`, `docs/index.html`: bundled local scanner in standalone and GitHub Pages editions, CSP hashes regenerated.
- `tests/qr.test.js`, `tests/qr-fixtures.json`, `examples/qr-sample-*.png`: synthetic QR fixtures and regression tests; 294/294 total passing.
- No npm dependency or remote QR decoder added. Native detection support varies; clean-image fallback is deliberately limited and does not correct damaged codes.

## GitHub-ready packaging

- Added `docs/index.html` and `.nojekyll` for GitHub Pages.
- Offline build now regenerates both entry points; added package verification tests and safer Git ignore/line-ending rules.
- Added README publishing steps. Detection and UI logic unchanged.

# Cyber Sentinel AI v1.1.0 — implementation and verification log

Original website preserved; this upgrade is a separate copy. Zero npm dependencies retained.

| Task | Changes | Files |
|---|---|---|
| 1 Verify | 136 baseline tests passed. Started local server. Direct Chromium navigation blocked; later isolated desktop/mobile rendering and live HTTP tested separately. | No source changes for baseline |
| 2 Detection | Digital arrest (30), lottery (15), authority impersonation (10), remote access (25); contextual payment, brand and PAN checks. | `src/config/rules.js`, `src/engine/messageDetector.js`, `src/engine/recommendations.js` |
| 3 Evasion | NFKC, invisible character removal, spaced acronyms, targeted leetspeak; no blanket substitution of numbers. | `src/engine/messageDetector.js` |
| 4 Languages | Hindi/Hinglish credential, urgency, refund, KYC patterns and negation; reviewed Hindi labels and fallback explanations. | `src/engine/messageDetector.js`, `public/hindi.js` |
| 5 Scoring | Explicit bonuses: brand + lookalike + pressure/credential (+15); lottery + private contact (+20); urgent KYC + shortener (+10). Bonuses share overlap group, lottery/prize overlap. Existing cap and breakdown preserved. | `src/config/rules.js`, `src/engine/riskScorer.js` |
| 6 AI | Optional consent-based fixed-provider explanation endpoint; validates allowlisted IDs; canonical titles only, no raw input. Local fallback and provider limits. | `src/engine/explain.js`, `src/app.js`, `src/config/settings.js`, `.env.example`, `public/hindi.js`, `public/website.js` |
| 7 UI | Compact hero; quick lab; scam fingerprint; language toggle; explain panel; privacy-safe canvas PNG and clipboard/share fallbacks; responsive styling. | `public/index.html`, `public/styles.css`, `public/website.js`, `public/hindi.js` |
| 8 Samples | Digital arrest, KBC, Hinglish, Hindi and benign bank alert; eleven total. Realistic-looking brand strings use reserved `.test` instead of potentially registered fake domains. Known shortener sample remains text-only. | `public/website.js`, `examples/sampleInputs.json` |
| 9 Copy | 30 indicators including one zero-weight informational rule and three bonuses; no mandatory AI, no submitted-link visits. | `public/index.html`, `README.md` |
| 10 Tests | Regression tests, benign controls, normalization, bonus overlap, AI consent/data minimization, provider errors, route/schema and rendering safeguards. | `tests/upgrade.test.js`, `tests-results.txt`, `benchmark-results.txt`, `examples/live-api-responses.json` |
| 11 Demo | Timed script and expected outputs; isolated Chromium UI checks at 1440px and 380px; actual HTTP regression checks. | `DEMO.md`, `browser-check-results.txt` |

Other changes: package/lockfile and engine metadata bumped to 1.1.0 without changing analysis schema 1.0; README and environment instructions updated. Original test files retained. No actual private API key included.
