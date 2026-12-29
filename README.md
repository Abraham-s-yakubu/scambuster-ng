# ScamBuster NG

ScamBuster NG is an interactive browser-based simulator for practicing how to spot digital scams. It presents realistic Nigerian WhatsApp, SMS, email, web portal, and voice-call scenarios, then asks users to classify each message and flag suspicious clues. It also includes a checker for pasted messages and a step-by-step guide for people who have already been scammed.

**Live app:** https://scambuster-ng.vercel.app

**Mirror (try this if the link above won't open on your network):** https://scambuster-ng.yakubu-s-abraham.workers.dev

**Watch the 1-minute showcase:** [docs/scambuster-ng-showcase.mp4](docs/scambuster-ng-showcase.mp4) (vertical video with voice-over)

## Features

- **Learn path:** 13 short lessons in five units (WhatsApp, text messages, email, websites, phone calls), easy to tricky, each mixing scams with genuine messages. Earn up to 3 stars per lesson (a star is needed to open the next lesson), points, and a daily streak. Progress is saved on the device only
- Free practice: Random Mix, a 20-case Marathon, and Review missed
- **Challenge a friend:** after a lesson or round, one tap shares "I got 4 out of 6, can you beat me?" with a link like `/?c=4-6`. The link carries only the two numbers (nothing else about the player). The friend sees a banner, plays a round of the same size, and is told whether they won
- Bottom tab bar: Learn, Check, Help, You
- Interactive clue tagging for suspicious senders, phrases, links, and domains
- Immediate feedback with explanations and red flags
- Trust score, completion time, round history, and rank results
- Legitimate messages mixed in with scams, so "always say scam" does not score well
- Optional analyst ("Dev Mode") and safety-guide panels
- Hints and case-by-case review after each round
- Responsive desktop and mobile layouts
- Browser-local progress and tutorial preferences
- Shareable end-of-round summaries
- **Check a message:** paste an SMS, WhatsApp message or email and see which common scam warning signs it contains (offline, nothing is uploaded)
- **Been scammed?:** a tick-off checklist of what to do in the first hour, with official reporting channels (bank, CBN, NPF-NCCC, EFCC, NCC)
- **Spaced repetition:** scenarios you get wrong come back in later rounds (marked "Missed before"), and a "Review missed" round replays only those
- **Works offline:** installable as an app (PWA); once loaded, practice, the message checker and the checklist work without a connection
- **Motion that explains:** a pulse ring confirms a press, icons cross-fade with a small blur, each new case wipes in, the page behind a dialog steps back a little, and a case opens from its row on the results list (View Transitions, with a plain fallback). Frequent actions are quick (an answer sheet opens in about 120 ms). Only transform and opacity are animated; everything switches off with reduced motion and Low-data mode
- **Playful feedback:** a confetti burst and stamped badge on a correct call, a shake on a miss, score pops, a clue-tap ripple, a "typing…" pause before WhatsApp messages appear, and a count-up on the results screen. All of it switches off in Low-data mode and when the device asks for reduced motion
- **Low-data mode:** skips web fonts and animations; switched on automatically if the browser's Data Saver is on
- **Optional anonymous usage counts:** off unless you configure it, no cookies, no personal data (see Data and Privacy)

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Lucide React
- Local JSON scenario data
- Node's built-in test runner and GitHub Actions for checks

## Getting Started

### Prerequisites

- Node.js 20.19 or newer (or 22.12+), as required by Vite 7
- npm

### Installation

```bash
git clone https://github.com/Abraham-s-yakubu/scambuster-ng.git
cd scambuster-ng
npm ci
```

### Development

```bash
npm run dev
```

Vite will print the local development URL, usually `http://localhost:5173`.

### Production Build

```bash
npm run build
npm run preview
```

The build output is generated in `dist/`.

### Checks

```bash
npm run validate   # scenario data checks
npm test           # unit tests: scoring, decks, message checker, translations
npm run check      # validate + test + production build
```

The same checks run in GitHub Actions on every push to `main` and every pull request.

## Project Structure

```text
src/
├── App.jsx                  # Application state, handlers and round flow
├── components/             # Simulators, modals, and screen sections (LearnScreen, YouScreen, TabBar,
│                           #   ResultsScreen, DecisionPanel, MobileActionBar)
├── data/
│   ├── scenarios.json      # Scam and legitimate training scenarios (edit this one)
│   ├── scenarioIndex.json  # Generated light index for the home screen; do not edit
│   └── reportingChannels.js # Official reporting contacts (re-verify periodically)
├── hooks/                  # Dialog focus, online/install status
├── i18n/                   # UI strings (English) and the t() helper
├── utils/
│   ├── deck.js             # Practice filters and randomized, balanced deck selection
│   ├── messageCheck.js     # Rule-based red-flag checker for pasted messages
│   ├── srs.js              # Spaced repetition (Leitner boxes counted in rounds)
│   ├── analytics.js        # Anonymous, opt-out usage counts (off by default)
│   ├── prefs.js            # Low-data mode and on-demand font loading
│   └── scoring.js          # Trust score, clue bonus and rank rules (unit tested)
├── index.css               # Tailwind styles and shared visual utilities
└── main.jsx                 # React entry point
public/                     # manifest, icons and sw.js (the service worker)
scripts/
├── validate-scenarios.mjs  # Scenario data checks (npm run validate)
└── generate-icons.py       # Regenerates the PWA icons (needs Pillow)
tests/                      # Unit tests (npm test)
```

## How It Works

Open a lesson (or a free-practice round) and the cases come in shuffled order. The active scenario is rendered as a simulated phone or desktop interface. Users can:

1. Mark suspicious text or sender details as clues.
2. Choose **Report as Scam** or **Looks Safe to Me**.
3. Review the explanation and the scenario's true red flags.
4. Continue through the round and inspect final results.

Scores begin at 50. Correct classifications add points, incorrect classifications subtract points, and correctly identified clues can add a small bonus. Clues you flag that are not actually suspicious cancel out correct ones one-for-one, and the feedback screen lists them. The score is capped between 0 and 100.

## Scenario Data

Scenarios are stored in `src/data/scenarios.json`. Each scenario may include:

- Platform and device type
- Sender or subject details
- Message parts and selectable clues
- Whether the scenario is a scam
- Difficulty, category, and hints
- Analyst metadata for the optional inspector view

The archive includes 52 scenarios across WhatsApp, SMS, voice calls, email and web portals (30 scams and 22 legitimate messages), covering fake visa/job offers, NIN-SIM linking threats, betting-tips and scholarship fees, family-emergency calls, fake app updates, e-signature links, hijacked-contact links, boss impersonation, loan and fine scams, utility and customs threats, robocalls, business email compromise, fake checkout and exam portals, and their genuine look-alikes. Rounds draw a balanced subset (6 cases for Random Mix, 8 for a focus mode, 20 for the Marathon), and each practice mode keeps a healthy scam/legit mix so that answering "scam" every time does not score well.

To add a scenario, append a unique object to `scenarios.json` and follow the structure of the existing entries, then run (this also refreshes `scenarioIndex.json`; `npm run dev` and `npm run build` do it automatically):

```bash
npm run validate
```

The validator checks required fields, unique IDs, link `trueUrl`s, that legitimate scenarios carry no red flags, that SPF/DKIM/DMARC are only used for email, and that every practice mode stays between 30% and 70% scams. Check any real brand names, domains, and phone numbers against the organisation's official site before adding them. Reload the app to include the scenario in practice rounds.

## Helper tools

**Message checker.** `src/utils/messageCheck.js` is a list of rules (OTP/PIN requests, upfront fees, call-forwarding codes, shortened or lookalike links, pressure and threats, and so on). It never says a message is safe; "no red flags found" is the best it can say. Add a rule by adding an entry to `RULES`, a weight to `RULE_WEIGHTS`, and `check.rule.<id>.label` / `.why` strings; `npm test` fails if a string is missing.

*How good is it?* It is a simple rule list, not a trained model. On 17 scam messages written after the first rules were tuned, it flagged about 7 in 10 as suspicious or worse and raised no false alarms on 11 genuine messages. That is a small sample, not a benchmark. Messages whose link text hides the real address cannot be caught from pasted text alone, and scammers change their wording, so treat a clean result as "nothing obvious", never as "safe".

**Reporting channels.** `src/data/reportingChannels.js` lists the contacts shown in the "Been scammed?" guide, each with the official page it was checked against. Phone numbers, emails and portal addresses change, so re-check them every few months and update `VERIFIED_ON`. Do not add a contact you have not confirmed on the organisation's own site. Bank hotlines are intentionally not listed; users are told to use the number on their card or in the bank's app.

**Spaced repetition.** `src/utils/srs.js` tracks scenarios the player answered wrongly. Intervals are counted in rounds: a miss comes back next round, then after 2, 4 and 8 rounds as it is answered correctly, and is then retired. At most half of any round is revisits, so rounds stay varied and balanced. State is in `localStorage` (`scambuster_ng_srs_v1`).

**Offline and install.** `public/sw.js` is a small hand-written service worker (no extra dependency). It caches the app shell and its hashed bundles, serves them cache-first, and falls back to the cached page when offline. `vite.config.js` stamps each build with an id so old caches are removed on deploy. It is registered only in production builds. To test offline: `npm run build && npm run preview`, open the site once, then switch the browser to offline in DevTools. Icons are in `public/icons` (regenerate with `python3 scripts/generate-icons.py`).

**Low-data mode.** A switch on the You screen. It skips loading the web fonts (about 80 KB) and turns off animations and blur. If the player never chose, it follows the browser's Data Saver setting.

**Languages.** All UI text is in `src/i18n/strings.js` (English) and used through `t()`. To add a language, add a table to `STRINGS` and its code to `LANGUAGES`; `npm test` checks that keys and placeholders match English.

## Usage counts (optional)

The app can count anonymous events (for example which scenarios are missed most) with [GoatCounter](https://www.goatcounter.com), which sets no cookies, stores nothing in the browser and does not keep IP addresses; it is free for non-commercial use. It is **off until you configure it**:

1. Create a free GoatCounter site and note its address, for example `https://yourname.goatcounter.com`.
2. In Vercel, add the environment variable `VITE_GOATCOUNTER_URL` = `https://yourname.goatcounter.com/count` and redeploy.

Only the events listed in `src/utils/analytics.js` are ever sent, as a name such as `answer-missed/scenario_05`. No user id, no message text (the checker reports only the result level), no scores. Nothing is sent in development builds, when the browser sends Do Not Track or Global Privacy Control, or after the player switches "Share anonymous usage counts" off on the You screen. In GoatCounter, the events list shows which scenarios are missed most.

## Hosting a free mirror

Some Nigerian ISPs have been reported to block parts of Vercel's network, so the app can be unreachable without a VPN on those connections. Because ScamBuster NG is a static site, you can host the same build on a second free host and share both links. No code changes are needed.

**Cloudflare** (free): Workers & Pages → Create → connect this repo. Leave the defaults: build command `npm run build`, deploy command `npx wrangler deploy`. `wrangler.jsonc` tells it to serve the `dist` folder.

**Netlify** (free): Add new site → Import from GitHub → pick this repo. `netlify.toml` already has the settings.

Both read `public/_headers` for the same security and caching headers as `vercel.json`. If you set `VITE_GOATCOUNTER_URL`, add it as an environment variable on each host too.

## Disclaimer

All scenarios are fictional training examples. Brand names (banks, fintechs, telecoms, couriers) appear only to show how scammers impersonate them; the organisations are not affiliated with this project and did not write these messages. Sender numbers and account numbers are dummy patterns (for example `+234 803 000 1111`). The only real figures are official contact lines marked as such in the "safe" scenarios, and they should be re-checked against each organisation's website from time to time.

## Security

- **Headers:** `vercel.json` (Vercel) and `public/_headers` (Cloudflare, Netlify) send the same headers: a strict Content Security Policy (own scripts and styles only, no framing, no plugins), `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS and COOP. `npm test` fails if the two files drift apart.
- **If you turn on analytics with a custom GoatCounter domain** (not `*.goatcounter.com`), add that domain to `img-src` in both files, or the browser will block the counting pixel.
- **No third-party code or fonts** run on the page, the app never writes HTML from data, and `npm audit` runs in CI. Dependabot opens weekly update PRs.
- Found a problem? Open an issue, or contact the owner privately through their GitHub profile.

## Data and Privacy

ScamBuster NG runs entirely in the browser. It does not require an API or backend.

The app stores only:

- The tutorial completion flag
- Seen scenario IDs
- Best score and completed round count
- Spaced-repetition progress (which scenarios you missed and when they are due)
- Low-data mode and analytics opt-out choices

This data is saved in `localStorage` on the current browser and can be removed by clearing the site's browser data. The service worker also keeps a copy of the app files in the browser's cache for offline use.

The web fonts are served from this site itself (no Google Fonts or other third-party requests) unless Low-data mode is on, and are cached for offline use.

Text pasted into the message checker is analysed on your device and is not stored or sent anywhere. Progress in the "Been scammed?" checklist is kept in memory only and disappears when the dialog closes.

## Contributing

Useful contributions, roughly in order of impact:

- **Translations:** add a language to `src/i18n/strings.js` (for example Hausa, Yoruba or Igbo).
- **New scenarios:** add realistic, current scams, plus genuine look-alikes. Use dummy phone and account numbers, and run `npm run validate`.
- **Checker rules:** add a rule and a test in `tests/messageCheck.test.mjs`. Please include a legitimate message the rule must not flag.
- **Reporting contacts:** re-verify the entries in `src/data/reportingChannels.js` against the organisations' official sites.

Run `npm run check` before opening a pull request.

## License

Released under the [MIT License](LICENSE). The scenario text is covered by the same license.
