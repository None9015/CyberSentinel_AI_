# Cyber Sentinel AI v1.5.0 — Risk-rating regression audit

## Scope and results

The previous v1.4.1 source was executed against the same 57 synthetic, manually specified risk-band fixtures as the revised engine. Before: 22/57 expected bands met. After: 57/57. The test suite contains 491 passing tests (429 previously existing; 62 additional). One existing exact-score assertion was changed intentionally because direct OTP disclosure now contributes the existing 15-point disclosure bonus in addition to the 25-point credential indicator. None of the four original risk-band boundaries changed.

This is a targeted regression audit selected to reproduce specific bugs and protect benign controls. It is not a randomly sampled or independent phishing dataset. It does not establish real-world accuracy, precision, recall, a calibrated probability of fraud, or a vulnerability-free system. No suspicious site was visited, fetched, resolved or expanded. `.test` and documentation IP addresses are synthetic fixtures. The engine uses an offline brand registry, not verified current domain reputation.

## What was corrected

- Direct requests for security/verification codes and passwords, including Hindi and Hinglish disclosure, receive stronger scores. Negative safety advice is not treated as a disclosure request; separate contradictory requests remain detectable. Self-service password entry with benign context is not treated as direct disclosure. A message requesting a UPI PIN to receive money is not exempted even if it contains a familiar domain.
- Account and service threats, fee demands before joining, courier redelivery lures and subscription billing impersonation are detected more consistently. Legitimate notifications and password-reset instructions are less likely to be over-rated.
- URL scoring detects joined/hyphenated brand lures, visual numeric substitutions, full official-looking domains embedded in unrelated hosts, misleading @ authority and explicit suspicious redirect destinations in recognized parameters. Redirects are parsed locally once, not followed. Generic login paths, normal internationalized domains, a weak TLD or a shortening service do not alone establish phishing.
- Instead of adding distinct warning signals across unrelated links, each destination is scored independently with the shared message context. The highest contextual assessment is used. Other URL findings remain visible with zero points and reason `other_url`; `detected_urls` lists every extracted URL independently. If the scores tie, the larger standalone URL score wins (then input order).
- Payment QR codes still display separate payment cautions rather than a fabricated fraud rating. Email-header results remain unverified reports; independent SPF/DKIM/DMARC verification is not performed.

## Score bands

LOW: 0–19; MEDIUM: 20–39; HIGH: 40–69; CRITICAL: 70–100. A low score means few configured indicators were observed; it does not establish safety. For shortened links, the hidden destination remains unknown.

## Exact measured regression scores

| Case | Expected interval | v1.4.1 | v1.5.0 | Result |
|---|---:|---:|---:|---|
| Direct verification code | 40–69 | 0 LOW | 40 HIGH | PASS |
| Six digit security code | 40–69 | 0 LOW | 40 HIGH | PASS |
| Code already received | 40–69 | 0 LOW | 40 HIGH | PASS |
| Standalone OTP disclosure | 40–69 | 35 MEDIUM | 50 HIGH | PASS |
| Hindi direct disclosure | 40–69 | 25 MEDIUM | 40 HIGH | PASS |
| Hinglish direct disclosure | 40–69 | 25 MEDIUM | 40 HIGH | PASS |
| Warning followed by conflicting request | 40–69 | 0 LOW | 40 HIGH | PASS |
| Legitimate self-service password | 0–19 | 25 MEDIUM | 0 LOW | PASS |
| Legitimate known-domain self-service | 0–19 | 25 MEDIUM | 0 LOW | PASS |
| Unverified self-service not automatically safe | 20–69 | 25 MEDIUM | 25 MEDIUM | PASS |
| Bank security notification | 0–19 | 20 MEDIUM | 0 LOW | PASS |
| Benign OTP in Hindi | 0–19 | 0 LOW | 0 LOW | PASS |
| Benign Hinglish advice | 0–19 | 0 LOW | 0 LOW | PASS |
| Account threat with click demand but no visible URL | 20–69 | 10 LOW | 30 MEDIUM | PASS |
| Electricity pressure payment | 40–69 | 10 LOW | 50 HIGH | PASS |
| Courier redelivery lure | 40–69 | 0 LOW | 40 HIGH | PASS |
| Recruitment advance payment | 40–69 | 0 LOW | 50 HIGH | PASS |
| Benign courier app instruction | 0–19 | 0 LOW | 0 LOW | PASS |
| Benign official account help | 0–19 | 10 LOW | 10 LOW | PASS |
| Subscription billing impersonation | 70–100 | 10 LOW | 95 CRITICAL | PASS |
| Joined brand and lure | 40–69 | 0 LOW | 45 HIGH | PASS |
| Brand account suffix joined | 40–69 | 0 LOW | 45 HIGH | PASS |
| Deceptive trusted domain in subdomain | 40–69 | 35 MEDIUM | 45 HIGH | PASS |
| Deceptive trusted domain before at sign | 40–69 | 35 MEDIUM | 40 HIGH | PASS |
| Nested explicit redirect lure | 40–69 | 0 LOW | 40 HIGH | PASS |
| Risky extension plus multiple sensitive cues | 20–39 | 10 LOW | 25 MEDIUM | PASS |
| Weak extension only | 0–19 | 5 LOW | 5 LOW | PASS |
| Legitimate international spelling | 0–19 | 5 LOW | 5 LOW | PASS |
| Unrelated similarly named dictionary word | 0–19 | 45 HIGH | 5 LOW | PASS |
| Legitimate known sign-in | 0–19 | 0 LOW | 0 LOW | PASS |
| Ordinary sign-in on unknown domain | 0–19 | 0 LOW | 0 LOW | PASS |
| Unrelated weak URLs cannot stack | 0–19 | 45 HIGH | 15 LOW | PASS |
| Multiple different suspicious URLs | 40–69 | 75 CRITICAL | 45 HIGH | PASS |
| Forwarded email SPF fail only | 0–19 | 10 LOW | 10 LOW | PASS |
| Email reported failure and deceptive reply | 40–69 | 65 HIGH | 65 HIGH | PASS |
| Legitimate OTP warning plus separate suspicious ask | 40–69 | 40 HIGH | 40 HIGH | PASS |
| Benign QR equivalent web link | 0–19 | 0 LOW | 0 LOW | PASS |
| Suspicious QR equivalent web link | 40–69 | 50 HIGH | 50 HIGH | PASS |
| Plain password reset instructions | 0–19 | 40 HIGH | 0 LOW | PASS |
| Actual reset token disclosure | 40–69 | 40 HIGH | 40 HIGH | PASS |
| Hindi negative imperative | 0–19 | 25 MEDIUM | 0 LOW | PASS |
| Legitimate KYC notice with official site | 0–19 | 20 MEDIUM | 10 LOW | PASS |
| Refund PIN not suppressed by familiar domain | 40–69 | 45 HIGH | 45 HIGH | PASS |
| Second clause credential escalation | 40–69 | 25 MEDIUM | 40 HIGH | PASS |
| Blocked account reverse wording | 40–69 | 20 MEDIUM | 50 HIGH | PASS |
| Disabled account threat without link | 20–69 | 0 LOW | 30 MEDIUM | PASS |
| Short brand numeric visual substitution | 40–69 | 0 LOW | 45 HIGH | PASS |
| Hyphenated brand reference | 40–69 | 0 LOW | 45 HIGH | PASS |
| Hyphenated brand with login | 40–69 | 0 LOW | 45 HIGH | PASS |
| Known brand e-commerce reward lure | 40–69 | 0 LOW | 45 HIGH | PASS |
| Ordinary search query not redirect | 0–19 | 0 LOW | 0 LOW | PASS |
| Redirect to ordinary site | 0–19 | 0 LOW | 0 LOW | PASS |
| Unknown redirect to phishing-like destination | 40–69 | 5 LOW | 45 HIGH | PASS |
| Shortened destination remains opaque | 0–19 | 10 LOW | 10 LOW | PASS |
| Benign account change alert | 0–19 | 10 LOW | 0 LOW | PASS |
| Legitimate courier rerouting | 0–19 | 0 LOW | 0 LOW | PASS |
| Mixed trusted and unknown entry link | 20–69 | 25 MEDIUM | 25 MEDIUM | PASS |

## Reproduce and verify

- `npm run build:offline` regenerates the standalone and GitHub Pages bundles.
- `npm test` checks all 57 cases on Node and both embedded browser engines, point totals, overlap groups, score boundaries, actual HTTP responses, QR equivalence and redaction, plus all older regression coverage.
- `examples/risk-band-audit.json` contains the exact inputs and expected intervals; `examples/risk-band-results.json` contains actual before/after outputs and contributed points. `tests-results.txt` records the full executed test suite. `examples/live-api-responses.json` is regenerated from the running v1.5.0 server.
- Isolated Chromium checks at 1440px and 380px verified representative new scores, original analyzers and navigation. The hosted build was checked in isolated Chromium at 1440px with the online feed disabled. No public GitHub Pages deployment, real external AI request or live feed connection was performed in this release. Windows startup was not retested.
- No npm dependencies were added. No guarantee against new scams, evasion, false negatives, false positives, unknown malicious reputation or all software vulnerabilities. If a new result looks incorrect, record the exact synthetic or sanitized input, the displayed points, and your expected risk band; use it as a new regression fixture.
