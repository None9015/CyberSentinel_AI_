# Cyber Sentinel AI v1.6 — Reputation and scoring audit

## Root cause
The previous engine evaluated structural URL and message cues. An ordinary-looking HTTPS phishing destination may contain none of the configured cues and therefore scored zero. No visual URL heuristic can establish whether the remote content is safe. The CISA KEV feed is a vulnerability catalog, not a phishing URL reputation feed.

## Corrections
- Exact locally loaded phishing-list matches receive 100/100 CRITICAL. This is a decision threshold, not 100% probability. The list is an operator-provided assertion, not independently authenticated by the application. Source and import time are reported; import time is not the publication date.
- Unfamiliar URLs that otherwise score zero receive 10 caution points (LOW numeric band). Browser UI and safety card present them as UNVERIFIED, not a green/safe verdict. Reference-registry addresses can retain zero structural points, but their contents are still unverified. No feed match is not a clean bill of health.
- Multiple sensitive hostname words, sensitive public-hosted paths, and sensitive actions requested through unfamiliar links now contribute contextual warning points. Ordinary public hosting and benign bank notifications remain low.
- Distinct URL fragments are retained because client-side destinations can differ. Exact canonical URL lookup preserves scheme, query, path and fragment. A scheme-less input checks HTTPS and HTTP; explicit schemes are kept distinct. The URL list does not blacklist all paths on a host.
- All URL/QR/message checks use the same engine. No submitted URL is fetched, resolved or opened. Imported URLs are hashed locally; hashes are not a privacy guarantee and should not be published from private feeds.

## Actual observed results
| Synthetic input/scenario | Score | Interpretation |
|---|---:|---|
| https://ordinary-destination.test/notice (no feed) | 10 | UNVERIFIED |
| Same exact URL after importing DEMO-ONLY fixture | 100 | CRITICAL, reported list match |
| Another unlisted path on same host | 10 | UNVERIFIED |
| https://account-verification.test/ | 20 | MEDIUM |
| https://ordinary-destination.pages.dev/login | 20 | MEDIUM |
| Confirm banking details through unfamiliar link | 35 | MEDIUM |
| Direct verification code disclosure | 40 | HIGH |
| http://paypa1.test/login | 50 | HIGH |
| Official Google homepage | 0 | Structural score only; UNVERIFIED in UI |
| Legitimate bank credit notification | 0 | LOW |

The fixture contains reserved .test URLs, not real reported phishing sites. The user did not provide the URL that failed. We cannot reproduce or assert its exact score. Actual PhishTank data could not be downloaded (DNS resolution blocked in execution environment); no real feed is bundled and no live lookup is claimed. Tests use synthetic lists.

## Verification
- 523/523 Node automated tests: 491 baseline tests (13 exact-zero expectations updated to keep ordinary unknown links in LOW band, fragment-dedup expectation updated) + 32 new regression tests.
- Hash implementation checked against Node crypto SHA-256. Tested exact-match behavior, data import restrictions, no raw query/secret leakage, same-host path/query/fragment isolation, server HTTP requests, QR routing and both offline browser bundles.
- Chromium desktop 1440px, mobile 380px and GitHub Pages bundle loaded in isolated browser; actual local file upload, 10→100 score, reset, unrelated paths, original analyzer actions, Hindi, QR, email and navigation passed. No JS errors, external requests, horizontal overflow. No live public Pages deployment or Windows launcher tested.
- Real-world accuracy, feed coverage/freshness and the user's particular URL are not validated. The app cannot inspect destination content, resolve hidden shortener URLs, authenticate payees or guarantee that a missing reputation match is safe.
