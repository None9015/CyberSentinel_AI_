# v1.7 reputation update — verification record

## What changed
The earlier build had only a manually imported exact URL list. An unfamiliar phishing site could still look ordinary. The online-capable edition now offers a one-click community hostname lookup, downloaded once into browser memory and reused for subsequent analyses. The feed is retrieved only on explicit click, never on every submitted URL. A successful load re-runs the current input. Clearing the list cancels an outstanding fetch. An unavailable or malformed feed never creates a successful match. A failed refresh keeps the prior list and reports unknown freshness.

Source: Phishing.Database, https://github.com/Phishing-Database/Phishing.Database (community reports, MIT-licensed project). Fixed download: https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt . No redistribution of the source data is bundled. The list may be incomplete, stale or incorrect; a download timestamp is not the source publication date. Only exact hostnames are matched (not sibling domains or suffixes). A hostname listing is not a verdict about an individual page. An exact URL report and a host report share the same overlap group.

`npm run reputation:sync` optionally downloads the official PhishTank verified/online JSON on the operator's computer and creates an exact-URL SHA-256 snapshot. The provider allows limited unauthenticated downloads; use a registered PhishTank app key in `.env` if necessary. The script contacts only the fixed provider endpoint, rejects redirects, applies size/time/row bounds, and atomically replaces the snapshot after validation. It does not log keys or raw reported URLs. `npm run build:offline` rebuilds the site with that snapshot. Restart the server after updating. Review the provider's terms before publishing the snapshot, including derived data. Provider documentation: https://phishtank.org/developer_info.php . No live database is included in this release.

## Scoring checks (synthetic reserved domains)
| Input / context | Actual score | Meaning |
|---|---:|---|
| Ordinary unknown URL, no list | 10 | Unverified (heuristic uncertainty, not fraud probability) |
| Same URL, exact hostname in test community feed | 60 | HIGH, reported hostname |
| Same URL, exact URL in loaded test list | 100 | CRITICAL, reported exact URL |
| Different path on same host, both lists loaded | 60 | Host report only |
| Unlisted sibling subdomain | 10 | Unverified |
| Ordinary public Google form page, no list | 10 | Unverified user-controlled content |
| Legitimate bank notification | 0 | LOW, not guaranteed safe |
| Built-in banking OTP scam | 100 | CRITICAL |

## Executed verification
- `npm test`: 540 tests passed, zero failed (523 prior tests and 17 new ones). See `tests-results.txt`.
- Browser checks at 1440 and 380 pixels used synthetic intercepted feed responses: initial successful load, automatic rescan, failed refresh, clearing, failed initial load, no unexpected external requests, and legitimate/banking controls. See `browser-online-reputation-results.txt`.
- Separate existing browser checks exercised local import, messages, URLs, QR, email headers, Hindi, navigation and no HTTP requests. See `browser-check-results.txt`.
- The actual live provider download could NOT be verified: DNS/network restrictions prevented access to both the GitHub raw feed and PhishTank in the execution environment. No production entries were fabricated. Tests do not establish real-world sensitivity/specificity. The user's exact failing URL was not supplied and has not been tested.

## Usage
- Open `OPEN-ONLINE.html` in a browser, or deploy `docs/index.html` via GitHub Pages, enter content and click **Load online reputation**. The browser may block local-file cross-origin access; in that case use HTTPS GitHub Pages or import a trusted local list.
- `OPEN-CYBER-SENTINEL.html` is strictly offline. It supports manual exact URL list import.
- Node server: use `npm run reputation:sync` for optional exact URL reputation; the browser-only community loader is not enabled in the server UI. The server remains zero-dependency and analyzes inputs without outgoing requests.
- No analyzer visits, resolves or opens the submitted URL. A reported match is not independently verified, and a missing match must never be interpreted as a safe link.
