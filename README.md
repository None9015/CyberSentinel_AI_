# Latest release: Cyber Sentinel AI v1.7

**For an online reputation check:** open `OPEN-ONLINE.html` (or publish `docs/` using GitHub Pages) and click **Load online reputation**. This opt-in feature downloads a public community hostname list and compares input locally. An exact hostname report contributes 60 points; an exact URL report from an imported list contributes 100 points, without double counting. Unknown links remain unverified. No live data is bundled, and provider connectivity was not verified here.

**For the Node backend:** optionally run `npm run reputation:sync` (PhishTank application key can be set in `.env`), then `npm run build:offline` and restart. Check provider terms before publishing downloaded or derived data. See [v1.7 verification record](REPUTATION-UPDATE-v1.7.md) for evidence, test limitations, and exact instructions. The rest of this README contains historical documentation from earlier releases.

# Cyber Sentinel AI v1.6.0 — Reputation-aware risk assessment

**523/523 automated tests passed.** 58 configurable indicators, zero npm dependencies. This release fixes the misleading zero-score presentation for unfamiliar links and adds optional local exact-URL phishing reputation checking. See [REPUTATION-AUDIT.md](REPUTATION-AUDIT.md). Scores are warning-sign strength plus explicitly labeled uncertainty points; not fraud probabilities. No real phishing feed is bundled because live source connectivity could not be verified.

## Open and test now

Double-click `OPEN-CYBER-SENTINEL.html` in Chrome or Edge. Expand **Phishing reputation list (optional)**, select `examples/reputation-DEMO-ONLY.txt` (synthetic demonstration only), and analyze `https://ordinary-destination.test/notice`. It scores 10 UNVERIFIED without the list and 100 CRITICAL with the list. Clear the list to restore defaults. This does not classify a real site as phishing. Browser imports last only for the current page session; no network or persistence. The same controls are available in the GitHub Pages build.

## Check real reported phishing URLs

Download an authorized current phishing URL list from a trusted provider, e.g. [PhishTank developer information](https://www.phishtank.org/developer_info.php). Use an uncompressed verified/online JSON array or a plain UTF-8 file containing one reported HTTP(S) URL per line. Provider terms, availability and coverage vary; do not import arbitrary lists or paste private URLs into public feed services. The importer accepts up to 10 MB / 50,000 rows and filters JSON for explicit verified and online flags. Imported hashes are compared locally; nothing is sent to the provider during analysis. A match is a report from the loaded list, not independent site verification; absence from the list does not establish safety.

For the Node backend, import locally before startup:

```sh
node tools/import-reputation.js /path/to/authorized-feed.json
npm run build:offline
npm start
```

The import writes only a hash snapshot and its import metadata to `src/config/reputation-data.js`; restart the server to load it. Review provider redistribution terms before committing a snapshot or generated browser bundles publicly. Hashes are not guaranteed anonymous; never bundle private URLs. The shipped repository contains an empty snapshot and synthetic example only. For a publicly hosted website, the browser import feature works without rebuilding. To publish source updates to GitHub Pages, upload the new `docs/index.html` and retain main /docs in Pages settings.

## Risk labels

LOW 0–19, MEDIUM 20–39, HIGH 40–69, CRITICAL 70–100 remain the numeric API bands. The UI displays UNVERIFIED instead of a low-risk badge for low-scoring links, including familiar domains. API `detected_urls[].reputation_status` is `listed_phishing`, `not_listed_unverified`, `no_reputation_data` or `unparseable`; `metadata.reputation` reports source, import timestamp and count. The new 10-point caution indicator applies only if an unfamiliar destination has no other structural indicator. An exact list match contributes 100 and is capped normally. All previous pages/analyzers retained. All findings remain evidence-based and no URL is visited.

## Prior release notes (historical)

# Cyber Sentinel AI v1.5.0 — Risk-rating reliability update

491/491 automated tests passed, including 62 new tests (57 risk-band fixtures plus 5 consistency, privacy, QR and live HTTP tests). The previous release met 22 of these 57 hand-labeled expected bands; this release meets all 57. These are curated regression checks, **not independent, statistically validated real-world detection accuracy**. See [SCORE-AUDIT.md](SCORE-AUDIT.md) for exact results and limitations. The current engine has 54 indicators and zero npm dependencies.

Use `OPEN-CYBER-SENTINEL.html` to open directly, `npm start` for the local server (Node.js 22+), or deploy `docs/` on GitHub Pages (main /docs). All three builds have the same risk engine and version 1.5.0. UPI payee identity, site reputation, redirects and pasted email authentication cannot be independently verified. The optional CISA feed is for published advisories, not phishing URL reputation.

## Risk-rating changes in 1.5.0

- Recognize direct verification/security-code disclosure, Hindi/Hinglish requests, contradictory safety advice and more coercive account/delivery/payment scenarios. Reduce false positives for genuine security alerts, self-service password instructions and Hindi negation.
- Recognize concatenated and hyphenated brand lures, full trusted-looking domains in unrelated subdomains, deceptive URL authority, and explicit high-risk nested redirect targets (one static inspection, no network access).
- Score the strongest message + single-URL context, not a union of weak URL signals from unrelated destinations. All extracted URLs remain visible with separate risk scores. Other-only indicators are retained with zero points and `other_url` as the exclusion reason. `metadata.scoring_url_index` identifies the zero-based contributing URL when present.
- Preserve the 0–100 scale, weights/overlap groups and the four risk-band boundaries. New scores are heuristic warning-sign strength, not fraud probability.

The sections below include historical release notes; older test counts and examples describe the stated historical version, not the current release.

# Cyber Sentinel AI — India Edition

**A privacy-first phishing and scam defense platform for Indian families.** Built for hackathon PS 01. English and Hindi explanations, Hinglish detection, digital arrest and UPI scam warnings, Scam Fingerprint and shareable Family Safety Cards.

## Release 1.4 — Threat Watch, About, Compliance and Aurora

The existing v1.3 risk engine and all 50 configured indicators are unchanged. The v1.4 user interface adds hash-routed About, Compliance and Threat Watch pages, a mid-dashboard rotating headline strip with pause/previous/next controls, and an animated teal/blue aurora background. The animation respects the operating system's reduced-motion preference. The new educational material is mainly in English; the existing Hindi analyzer and core navigation remain available.

### Threat Watch: sources, privacy and freshness

- India advisory desk: four dated CERT-In entries, reviewed 5 December 2026, from [CERT-In's 2026 advisory list](https://cert-in.org.in/s2cMainServlet?pageid=PUBADVLIST02&year=2026). These are a bundled snapshot, not live incident telemetry.
- Hosted GitHub Pages and local server: select **Threat watch → Enable live feed**. The browser requests the public CISA Known Exploited Vulnerabilities catalog via its official [GitHub mirror](https://github.com/cisagov/kev-data) at a fixed HTTPS URL. Latest eight valid records display their catalog addition dates and defensive remediation guidance. It refreshes every 15 minutes while enabled and visible, and supports manual refresh. Catalog publication is not a measurement of attacks happening now; the upstream source controls its own update cadence. Disable live feed to stop requests; cached results remain visible and are explicitly labeled on failures.
- No analyzer input, credentials, QR images, email headers or user-generated URLs are sent to that feed. Requests omit credentials and referrer; redirects are disallowed; the request has a 12-second timeout and a 6 MiB response limit. CSP allows only the exact catalog endpoint in addition to necessary local API access in server mode. Feed text is rendered with textContent and outgoing source links are fixed.
- Standalone HTML: `OPEN-CYBER-SENTINEL.html` has no network-capable feed code and keeps `connect-src 'none'`. It displays the dated Indian advisory snapshot and headline row. Use the hosted or local server edition for live refresh. No threat feed API key or npm dependency is required.
- **Compliance page**: individual cybersecurity hygiene, incident reporting and organizational controls, with links to [CERT-In directions](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) and [India's cybercrime portal](https://cybercrime.gov.in/). Educational guidance only; not legal advice, certification, or a claim that the app meets every regulatory obligation.

### Verification and deployment

396/396 automated tests passed (385 existing tests, three static-build expectations updated to reflect the restricted feed connection; 11 new threat-feed tests). Isolated Chromium at 1440px and 380px passed original analyzer interactions, navigation, headline controls and reduced-motion behavior. Hosted feed success, error, cached fallback, opt-in and disable behavior were tested with an intercepted fixture, not real CISA data. The environment could not resolve the public feed hostname, so actual network availability/CORS and public GitHub Pages deployment remain unverified. No new package dependencies. This was the v1.4 baseline; v1.4.1 now reports matching engine and package versions.

**GitHub Pages:** use the prebuilt `docs/index.html`, with `main` + `/docs` in Pages settings. Rebuild both variants with `npm run build:offline` after source changes. The hosted variant deliberately differs from the standalone variant only in the fixed public feed permission and loader. Do not upload secrets or `.env`.

## Release 1.3 — scoring audit and email headers

Cyber Sentinel AI retains the original message, URL, QR, Hindi/Hinglish and Family Safety Card features, with a strengthened 50-indicator rule engine and a dedicated email-header analyzer. This release includes 52 hand-labeled scoring regression cases (plus four scoring consistency tests), 35 email tests and the existing 294 tests. All 385 automated tests passed. These synthetic regression cases are not a statistically representative accuracy benchmark; no fraud probability or real-world accuracy percentage is claimed.

| Synthetic case | Previous score | Current score |
|---|---:|---:|
| HTTP lookalike login | 35 | 50 HIGH |
| HTTPS lookalike login | 30 | 45 HIGH |
| Unknown account verification link | 10 | 60 HIGH |
| Direct OTP disclosure | 25 | 40 HIGH |
| Legitimate OTP receipt | 25 | 0 LOW |
| Normal courier cash on delivery | 30 | 0 LOW |
| Similar dictionary word | 25 | 5 LOW |

Scoring continues to use LOW 0–19, MEDIUM 20–39, HIGH 40–69, CRITICAL 70–100. Scores are warning-sign strength, not a statistical probability. Correlated signs share overlap groups; capped contributions sum to the displayed score. Shortened links are treated as unresolved destinations, not verified safe; no URLs are fetched. Full audit cases and expected score intervals are in `examples/scoring-audit.json`.

### Email header analyzer

Select **Email headers**, then paste the raw header block from Gmail's message menu → Show original, or your email client's equivalent. A built-in sample is available. The engine compares From and Reply-To registrable domains, detects duplicated or unsupported sender fields, detects brand resemblance or suspected display-name impersonation, and reports SPF/DKIM/DMARC status from Authentication-Results. Return-Path mismatch and missing authentication are informational only; overlapping authentication failures do not stack. A reported PASS never proves legitimacy or reduces other warnings. The parser supports common single-mailbox fields and folded lines, not every RFC mailbox syntax. It does not independently validate SPF, DKIM, DMARC, DNS, Received hops, signatures, attachments, or message content. Explicit email mode stops at the first blank line and ignores the body; Auto recognizes header-only input and treats content with a body as a message. No raw header, email address, subject, Message-ID, DKIM signature or routing detail is returned or sent to AI. The report exposes only canonical statuses and non-identifying warning descriptions. Use your provider's original security report for independent confirmation.

Example request: `POST /api/analyze/email` with JSON `{"input":"From: alerts@example.test\nAuthentication-Results: mx.test; spf=pass; dkim=pass; dmarc=pass"}`. The result includes `email_header.authentication`, `email_header.verification_status` (`unverified_pasted_headers`) and the standard scoring fields. You can also send `type: "email"` to `/api/analyze`.

## QR code verifier — scan before you trust

Select **QR code verifier** in the analyzer, then upload a PNG, JPEG or WebP image (up to 5 MB), or use **Try sample QR**. Web links and plain text are automatically passed to the existing risk engine. UPI payment QR codes display the recipient and requested amount as separate cautionary information, not a scored fraud verdict. No payment app is launched. Unknown URI schemes are rejected. The QR image is decoded locally and is never sent to an API. The server edition sends only decoded web/text content to its existing local analysis endpoint; the Pages edition keeps even that content in the browser.

Browser-native QR detection is used when available. The bundled, zero-dependency fallback supports clean, straight, tightly cropped, single QR images (Model 2 versions 1–10, numeric/alphanumeric/byte content, supported ECI, 90° rotations). It verifies both format fields and Reed–Solomon syndromes and rejects corrupted data instead of attempting correction. It is not a general-purpose camera scanner: angled, damaged, complex or high-version codes may fail, particularly in browsers without native detection. Paste decoded text manually if necessary. No identity, payment beneficiary, link safety or QR authenticity is independently verified. A LOW score does not guarantee safety.

Try `examples/qr-sample-1.png` (synthetic lookalike URL, 50 HIGH), `qr-sample-2.png` (legitimate Amazon URL, 0 LOW), `qr-sample-3.png` (synthetic UPI recipient, ₹499; not a real payment request), or `qr-sample-4.png` (plain text). Do not scan them with a payment app. All 385 automated tests passed, including matrix, raster, corrupted-data, scheme validation and existing regression tests. Isolated Chromium checks used the actual offline page and local decoder, including sample and uploaded images at desktop/mobile widths. No live hosted deployment or Windows launcher test was performed in this environment.

## Publish your live demo with GitHub Pages

The complete browser-only edition is prebuilt in `docs/index.html`. No Node.js, server, API key, or npm dependencies are needed for GitHub Pages. Only this static directory is published; the Node.js backend remains available in the repository for review and local use.

1. Create a public GitHub repository named `cyber-sentinel-ai` at https://github.com/new. Do not initialize it with a README if using the command-line instructions below.
2. Upload the **contents** of this extracted folder (not the ZIP or the enclosing folder), preserving `docs/`, `src/`, `public/`, `tests/`, and the other files. Commit to `main`. Use GitHub's **Add file → Upload files** (or the initial upload link in an empty repository).
3. In the repository, select **Settings → Pages → Build and deployment**. Set Source to **Deploy from a branch**, select `main` and `/docs`, and save.
4. Once deployment succeeds, use **Visit site** in Pages settings. The address will have the form `https://YOUR-USERNAME.github.io/cyber-sentinel-ai/` (an example, not an existing deployment).

The hosted demo analyzes everything in the visitor's browser, with English/Hindi local explanations and no external AI calls. Optional Threat Watch refresh contacts only the public catalog; analysis remains local. GitHub Pages does not execute the Node.js server. To use optional external AI or the REST API, run the server edition separately; never place API keys in the published HTML or commit `.env`.

### Update the hosted demo after editing code

Run `npm run build:offline` with Node.js 22+ to regenerate both `OPEN-CYBER-SENTINEL.html` and `docs/index.html`, then `npm test`. Commit and push the updated source and generated files. The Pages site is rebuilt from the selected branch. See [GitHub's Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### Optional: upload with Git instead of the browser

In the extracted project folder, with Git installed and a new empty repository created:

```sh
git init -b main
git add .
git commit -m "Initial Cyber Sentinel AI release"
git remote add origin https://github.com/YOUR-USERNAME/cyber-sentinel-ai.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your actual GitHub username. For an existing repository, integrate these files on a separate branch rather than force-pushing or overwriting teammates' work.

## Fixed startup / open immediately

**Double-click `OPEN-CYBER-SENTINEL.html`** for the fully local browser edition. No Node or server is required. All detection, Hindi/English local explanations, and PNG/JSON export are available; optional external AI is disabled. The file includes the bundled PSL; its attribution/license are in `src/config/PSL-LICENSE.md`. For API/optional AI use, `START-WEBSITE.bat` validates Node 22+, starts the server, opens your default browser, handles a busy port and falls back to the standalone file on startup error. `npm start` prints the actual URL without opening a browser. Regenerate the offline file after engine/UI changes with `npm run build:offline`. See `OPEN-FIRST.txt`.

## Technical overview (v1.3.0)

A complete local website and deterministic JavaScript backend for hackathon PS 01. It detects warning signs in messages, URLs, QR content and email headers, not whether a sender or website is actually malicious. No LLM, network lookup, database, API key, or external service is needed for analysis. Optional English/Hindi AI explanations require explicit consent and a server-side API key. It never resolves, downloads, opens, or executes submitted URLs.

## Quick start (Windows / macOS / Linux)

Install Node.js 22 or newer (tested with 22.16.0). Extract the ZIP and open a terminal in `Cyber-Sentinel-AI`.

```sh
npm start
```

Open **http://127.0.0.1:5000/** in your browser. On Windows you can double-click `START-WEBSITE.bat` instead of entering the command. Keep the terminal open. The dashboard and API are served by the same process; no second terminal, dependency installation or API key is needed. `npm test` runs the automated tests. The health check is `/api/health`. The development command is `npm run dev`; stop with Ctrl+C. `npm run benchmark` measures local engine execution. The application has zero npm dependencies; `npm install --offline --ignore-scripts` also works. `npm ci --offline --ignore-scripts` can be used with the included lockfile. Node.js built-in HTTP is used instead of Express because the build environment could not reach the npm registry; the HTTP API contract is unchanged. The bundled Mozilla Public Suffix List (PSL) snapshot replaces tldts, with exact/wildcard/exception and private-suffix handling. See `src/config/PSL-LICENSE.md` for source and license. Keep this snapshot updated when deploying; it is not fetched at runtime.

## Architecture

```text
Cyber-Sentinel-AI/
  START-WEBSITE.bat
  public/            dashboard HTML, CSS and JavaScript
  package.json / package-lock.json / .env.example
  src/
    server.js        entry point and graceful shutdown
    app.js           HTTP routes, validation, CORS, rate limits, error handling
    index.js         public engine exports
    config/          settings, detection weights, brand registry, PSL
    utils/           URL normalization/extraction, suffix and similarity logic
    engine/          messageDetector, urlDetector, riskScorer,
                     analyzer, recommendations, explain, emailDetector
  tests/             engine and HTTP integration tests
  examples/          test inputs, recorded live API outputs, benchmark, browser demo
  tests-results.txt / benchmark-results.txt / CHANGELOG.md / DEMO.md
```

`analyzeInput(input, type)` orchestrates `extractURLs`, `detectURL`, `detectMessage`, `calculateRisk` and `generateRecommendations`. Import from `src/index.js` in Node.js. `detectMessage` returns an array of indicators; `detectURL` returns `{hostname, registrable_domain, indicators}`. Individual detectors report configured weights with zero contributed points until `calculateRisk` is applied. Message detection can receive contextual options `{urlRisk, hasLinks}`; normally use the unified analyzer. Supported types are `auto`, `message`, `url`, and `email`. Auto recognizes a header-only block, a standalone URL, or a message.

## API contract

Base URL `http://127.0.0.1:5000`. All POSTs use `Content-Type: application/json` (UTF-8); no authorization header for the local demo.

| Method | Path | Request |
|---|---|---|
| GET | /api/health | no body |
| POST | /api/analyze | `{ "input": "...", "type": "auto" }` (type optional) |
| POST | /api/analyze/message | `{ "input": "..." }` |
| POST | /api/analyze/url | `{ "input": "..." }` |
| POST | /api/analyze/email | `{ "input": "..." }` |
| POST | /api/explain | `{ "indicator_ids": ["CREDENTIAL_REQUEST"], "language": "hi", "consent": false }` |

Fixed-type endpoints optionally accept the matching type only. Unknown body fields and non-string inputs are rejected. Message inputs must be nonempty and at most 20,000 UTF-16 code units by default. A message can contain at most 30 distinct extracted URLs (overflow is rejected, never silently truncated). Malformed embedded links may be returned as zero-point informational findings. Direct malformed URL requests return 400. All successful analysis responses contain `success`, `schema_version`, `input_type`, `rule_score`, `risk_score`, `risk_category`, `summary`, `indicators`, `detected_urls`, `recommended_actions`, `score_breakdown`, `metadata`, and `disclaimer`. Indicator fields include ID, title, source, severity, weight, points, scored, overlap_group, evidence, explanation, recommended_action, and optional exclusion_reason. `detected_urls` contains safe display hostnames, registrable domain when available, independent URL risk score/category, and indicator IDs, but no raw URL or query values. See `examples/live-api-responses.json` for complete actual responses.

PowerShell example:

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:5000/api/analyze -ContentType 'application/json' -Body '{"input":"Share your OTP immediately.","type":"message"}'
```

Unix curl example:

```sh
curl -X POST http://127.0.0.1:5000/api/analyze -H 'Content-Type: application/json' -d '{"input":"Share your OTP immediately.","type":"message"}'
```

This returns 35 (MEDIUM), from the credential request and urgency. Error example:

```json
{"success":false,"schema_version":"1.0","error":{"code":"INVALID_INPUT","message":"Input must be a non-empty string."}}
```

Status codes: 400 invalid input; 403 denied browser origin or unexpected local Host; 404 unknown endpoint; 405 incorrect method; 413 body/input too large; 415 unsupported content type/encoding; 422 excess links; 429 rate limit; 503 concurrency cap; 500 unexpected internal error. Transport failures (including timeouts, malformed HTTP, disconnected clients) may close a connection without a JSON body.

## Scoring

The score is an engineering heuristic, not a probability or validated accuracy measure. Categories: LOW 0–19; MEDIUM 20–39; HIGH 40–69; CRITICAL 70–100. Repeated IDs merge, strongest weights win within overlap groups, and repeated links cannot multiply the same indicator. Related scam scenario labels share one group; prize and lottery labels share the prize group; the combination bonuses share a single combination group (strongest wins); punycode, mixed-script deception, and lookalike findings share another. The 100 cap is allocated by descending configured weight after overlap selection, so lower-weight indicators may receive partial or zero points. The strongest contextual link is selected independently; unrelated URLs do not accumulate into a single threat score. `score_breakdown.message_points + url_points = final_score`; `uncapped_score` is the independent weight sum before cap. URL-level scores are standalone and must not be summed to calculate the overall score.

| ID | Weight |
|---|---:|
| DIGITAL_ARREST | 30 |
| LOTTERY_SCAM | 15 |
| AUTHORITY_IMPERSONATION | 10 |
| REMOTE_ACCESS | 25 |
| COMBO_BRAND | 15 |
| COMBO_LOTTERY | 20 |
| COMBO_KYC | 10 |
| CREDENTIAL_REQUEST | 25 |
| LOOKALIKE_DOMAIN | 25 |
| PAYMENT_REQUEST | 20 |
| UNICODE_DECEPTION | 20 |
| IP_ADDRESS | 15 |
| URL_CREDENTIALS | 15 |
| URGENCY_LANGUAGE | 10 |
| SHORTENED_URL | 10 |
| BRAND_IMPERSONATION | 10 |
| KYC_REQUEST | 10 |
| COURIER_SCAM | 10 |
| JOB_SCAM | 10 |
| PRIZE_BAIT | 10 |
| GOVERNMENT_IMPERSONATION | 10 |
| SUSPICIOUS_SUBDOMAINS | 10 |
| HTTP_URL | 5 |
| SUSPICIOUS_TLD | 5 |
| LONG_URL | 5 |
| URL_PATTERN | 5 |
| PLATFORM_MIGRATION | 5 |
| PUNYCODE | 5 |
| GENERIC_GREETING | 2 |
| MALFORMED_URL | 0 |

Rules, weights, trusted brand-domain associations, shorteners and TLDs live in `src/config/rules.js`. Subdomain count, long URL and encoding thresholds are in `urlDetector.js`. Trusted-domain registry is a heuristic allowlist, not live verification; edit and re-test for your deployment. The message rules normalize NFKC, invisible characters, common spaced acronyms and targeted leetspeak tokens, with Hindi and Hinglish request/threat patterns. They use context and basic negation detection for Indian banking, KYC, payment, courier, employment, government, prize and platform scams. URL rules include numeric IPv4/IPv6, punycode, mixed scripts, selected confusables, edit distance including transpositions, domain/brand placement, explicit HTTP, credentials, length, shortening, and path/encoding checks. The PSL includes private rules such as github.io.

## Member 1 — frontend integration

Use the following in your existing frontend (React/Vite/vanilla JS). Do not render evidence with innerHTML or turn detected domains into clickable links. Render using React's escaped text interpolation or `textContent`.

```js
async function analyze(userInput, type = 'auto') {
  const response = await fetch('http://127.0.0.1:5000/api/analyze', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({input: userInput, type})
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.error?.message || 'Analysis failed');
  return result;
}
```

Use `risk_score`, `risk_category`, `indicators` (show points and explanations), `detected_urls`, and `recommended_actions`. Show disclaimer prominently. The complete dashboard is served from `/` on the API server. `npm run demo` remains available as the older, optional integration example; it is not required.

## Member 3 — AI explanations

The integrated explanation panel calls `POST /api/explain` after analysis. It accepts exactly three fields: `indicator_ids` (array of allowlisted rule IDs), `language` (`en` or `hi`), and `consent` (boolean). Arbitrary titles, raw messages, URLs, evidence and scores are rejected. The server reconstructs canonical titles; it never transmits the submitted text, hostname, evidence, or deterministic score to the provider.

```json
{"indicator_ids":["DIGITAL_ARREST","PAYMENT_REQUEST"],"language":"hi","consent":false}
```

Response: `{ "success": true, "source": "local", "language": "hi", "reason": "consent_not_given", "explanation": "..." }`. A successful provider response has `source: "ai"`; no score field is returned. Do not treat an AI explanation as verified evidence. The engine score remains authoritative. No key, no consent, no indicators, provider errors or oversized/invalid provider responses fall back to reviewed local explanations. The provider may process/retain the IDs and titles under its own terms, and the optional call may incur charges. Consent can be withdrawn for subsequent requests, not for data already sent. The UI does not call the provider until the user explicitly requests an explanation with the checkbox enabled.

To enable optional OpenAI integration, copy `.env.example` to `.env`, uncomment `OPENAI_API_KEY` and insert your own key (never commit it or put it in frontend code). Optionally configure `OPENAI_MODEL` to a compatible chat-completions model available to your API account. Restart the server. Requests go only to the fixed `https://api.openai.com/v1/chat/completions` endpoint; redirects are disabled, output and response size are bounded, timeout 6.5 seconds, at most six provider calls per IP/minute and four concurrent provider calls. No live API key was available in this environment: provider contract, consent and error handling are mock-tested, not live-tested. The demo works entirely offline without the key.

## Configuration

Copy `.env.example` to `.env` and edit before starting. Node 22 loads it automatically. Defaults bind to localhost only.

| Variable | Default | Purpose |
|---|---|---|
| PORT | 5000 | server port |
| HOST | 127.0.0.1 | bind address (do not expose without deployment review) |
| CORS_ORIGINS | localhost/127.0.0.1 ports 3000 and 5173 | comma-separated exact HTTP(S) browser origins |
| MAX_INPUT_LENGTH | 20000 | configurable up to 20,000 |
| MAX_URLS | 30 | configurable up to 30 |
| RATE_LIMIT | 60 | per socket IP per fixed one-minute window |
| OPENAI_API_KEY | empty | optional server-only API key; leave unset for offline use |
| OPENAI_MODEL | gpt-4.1-mini | optional provider model |

## Security review and limits

- Zero third-party npm runtime dependencies. Static local URL analysis only; no outgoing requests or DNS resolution on submitted hosts. Optional AI explanation uses a fixed provider endpoint and sends only allowlisted indicator metadata with consent. No dynamic code, shell invocation, raw request logs, disk storage or secrets in config.
- Body size cap, strict JSON shape/type validation, bounded inputs/URL counts, bounded edit distance, restricted CORS, cache prevention, security headers, concurrency limits, timeouts, rate limiting by actual socket address (not spoofable forwarded headers), generic errors.
- Raw message text, passwords in URL authority, raw paths, query values and fragments are not returned. Message evidence is limited to recognized terms. Display hostnames are partially redacted for common secret-like patterns; arbitrary secrets encoded in hostname labels cannot be reliably recognized. Do not submit real secrets. Frontends must treat all fields as untrusted.
- Regex rules and confusable mappings are incomplete and can be evaded; multilingual detection is not comprehensive. Context/negation handling is heuristic, not natural-language understanding. Some legitimate requests can score high, some scams can score low. Brand registry and PSL are snapshots. Bare-link extraction is approximate and links split across whitespace/obfuscation may not be extracted.
- No domain ownership, certificate, malware, redirect expansion, or live threat intelligence verification. HTTPS is not proof of safety.
- No authentication, TLS termination, distributed rate limit or formal independent audit. CORS is not authentication. This is designed for localhost hackathon use. Public deployment needs TLS, authentication or abuse prevention, reverse proxy limits, patched Node.js, and independent security review. No claim of zero vulnerabilities or production-grade detection accuracy is made.

## Testing and troubleshooting

Run `npm test`; the suite includes benign cases, detection, public suffixes, deduplication, score boundaries, cap, redaction, malformed URLs, Unicode, HTTP routes, rate limits, validation, CORS and security headers. Actual outputs are in `tests-results.txt`, `benchmark-results.txt` and `examples/live-api-responses.json`. Benchmark timings are from the build machine, not guaranteed on other machines. A zero-dependency npm install reported zero dependency vulnerabilities; this does not audit application code or the Node.js runtime.

If port 5000 is occupied, set `PORT=5001` in `.env` and open the corresponding port in your browser. The integrated frontend uses relative API URLs. If the browser reports CORS, set the exact frontend origin, restart and retry. If `node --env-file-if-exists` is unsupported, upgrade Node.js. If rate-limited, wait for the minute window to reset. If a message has too many URLs, analyze smaller pieces. If the optional demo port is occupied, stop that service or use your own frontend.

Future improvements: broader Hindi/Hinglish coverage, Kannada and other languages, stronger Unicode confusable data, structured safe evidence, calibration on labeled datasets, adversarial fuzzing, public deployment hardening and regularly refreshed domain data.

## Integrated website verification

The dashboard supports auto/message/URL modes, a compact analyzer, four-category scam fingerprint, risk gauge, score breakdown, evidence, recommendations, hostname-only link report, eleven synthetic examples, English/Hindi controls and explanations, and JSON export. The family safety card can be copied or shared/downloaded as a PNG; it contains score, category, a few canonical warning labels, safe next steps and caveat, not raw messages, links, evidence or AI output. Clipboard/Web Share support varies by browser, so PNG download is the fallback. Some technical evidence labels and navigation text remain in English. No results are persisted in browser storage.

Verification: direct Chromium navigation to localhost was blocked by the managed administrator policy. We separately exercised the started HTTP server using real HTTP requests and rendered the actual HTML/CSS/JS in an isolated Chromium document with real engine-generated fixture responses at 1440px and 380px. The fixture test verified bank/critical, digital arrest/critical, benign/low, Hindi explanation, PNG download, no uncaught JS errors and no horizontal overflow. This is not an end-to-end live browser test or independent security audit. See `CHANGELOG.md`, `DEMO.md`, `tests-results.txt`, `benchmark-results.txt` and `examples/live-api-responses.json` for actual results and instructions. The website remains local by default, not a publicly hosted deployment.

The financial fraud reporting guidance uses India's National Cyber Crime Reporting Portal: https://cybercrime.gov.in/ and its official 1930 helpline information: https://cybercrime.gov.in/Webform/Crime_NodalGrivanceList.aspx .
