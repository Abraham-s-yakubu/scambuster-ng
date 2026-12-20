# ScamBuster NG

ScamBuster NG is an interactive browser-based simulator for practicing how to spot digital scams. It presents realistic Nigerian WhatsApp, SMS, email, web portal, and voice-call scenarios, then asks users to classify each message and flag suspicious clues. It also includes a checker for pasted messages and a step-by-step guide for people who have already been scammed.

**Live app:** https://scambuster-ng.vercel.app

## Features

- Practice scenarios across WhatsApp, SMS, voice calls, email, and web portals
- Random mixed rounds or focused practice by channel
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
- English and Nigerian Pidgin interface (first draft, see below)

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
├── components/             # Simulators, modals, and screen sections (FocusBar,
│                           #   ResultsScreen, DecisionPanel, MobileActionBar)
├── data/
│   ├── scenarios.json      # Scam and legitimate training scenarios
│   └── reportingChannels.js # Official reporting contacts (re-verify periodically)
├── hooks/                  # Shared hooks (dialog focus management)
├── i18n/                   # strings.js (en + pcm) and the language provider
├── utils/
│   ├── deck.js             # Practice filters and randomized, balanced deck selection
│   ├── messageCheck.js     # Rule-based red-flag checker for pasted messages
│   └── scoring.js          # Trust score, clue bonus and rank rules (unit tested)
├── index.css               # Tailwind styles and shared visual utilities
└── main.jsx                 # React entry point
scripts/
└── validate-scenarios.mjs  # Scenario data checks (npm run validate)
tests/                      # Unit tests (npm test)
```

## How It Works

Each round starts from a shuffled set of scenarios. The active scenario is rendered as a simulated phone or desktop interface. Users can:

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

The archive includes 40 scenarios across WhatsApp, SMS, voice calls, email and web portals (23 scams and 17 legitimate messages), covering fake visa/job offers, hijacked-contact links, boss impersonation, loan and fine scams, utility and customs threats, robocalls, business email compromise, fake checkout and exam portals, and their genuine look-alikes. Rounds draw a balanced subset (6 cases for Random Mix, 8 for a focus mode, 20 for the Marathon), and each practice mode keeps a healthy scam/legit mix so that answering "scam" every time does not score well.

To add a scenario, append a unique object to `scenarios.json` and follow the structure of the existing entries, then run:

```bash
npm run validate
```

The validator checks required fields, unique IDs, link `trueUrl`s, that legitimate scenarios carry no red flags, that SPF/DKIM/DMARC are only used for email, and that every practice mode stays between 30% and 70% scams. Check any real brand names, domains, and phone numbers against the organisation's official site before adding them. Reload the app to include the scenario in practice rounds.

## Helper tools and languages

**Message checker.** `src/utils/messageCheck.js` is a list of rules (OTP/PIN requests, upfront fees, call-forwarding codes, shortened or lookalike links, pressure and threats, and so on). It never says a message is safe; "no red flags found" is the best it can say. Add a rule by adding an entry to `RULES`, a weight to `RULE_WEIGHTS`, and `check.rule.<id>.label` / `.why` strings in every language; `npm test` fails if a string is missing.

**Reporting channels.** `src/data/reportingChannels.js` lists the contacts shown in the "Been scammed?" guide, each with the official page it was checked against. Phone numbers, emails and portal addresses change, so re-check them every few months and update `VERIFIED_ON`. Do not add a contact you have not confirmed on the organisation's own site. Bank hotlines are intentionally not listed; users are told to use the number on their card or in the bank's app.

**Pidgin.** `src/i18n/strings.js` holds every UI string in English (`en`) and Nigerian Pidgin (`pcm`). The Pidgin is a first draft and needs review by native speakers. The practice scenarios, Safety Guide and tutorial are still English only. To add a language, add a table to `STRINGS` and its code to `LANGUAGES`.

## Disclaimer

All scenarios are fictional training examples. Brand names (banks, fintechs, telecoms, couriers) appear only to show how scammers impersonate them; the organisations are not affiliated with this project and did not write these messages. Sender numbers and account numbers are dummy patterns (for example `+234 803 000 1111`). The only real figures are official contact lines marked as such in the "safe" scenarios, and they should be re-checked against each organisation's website from time to time.

## Data and Privacy

ScamBuster NG runs entirely in the browser. It does not require an API or backend.

The app stores only:

- The tutorial completion flag
- Seen scenario IDs
- Best score and completed round count
- Your language choice (English or Pidgin)

This data is saved in `localStorage` on the current browser and can be removed by clearing the site's browser data.

Text pasted into the message checker is analysed on your device and is not stored or sent anywhere. Progress in the "Been scammed?" checklist is kept in memory only and disappears when the dialog closes.

## Contributing

Useful contributions, roughly in order of impact:

- **Pidgin review and other languages:** improve `src/i18n/strings.js`.
- **New scenarios:** add realistic, current scams, plus genuine look-alikes. Use dummy phone and account numbers, and run `npm run validate`.
- **Checker rules:** add a rule and a test in `tests/messageCheck.test.mjs`. Please include a legitimate message the rule must not flag.
- **Reporting contacts:** re-verify the entries in `src/data/reportingChannels.js` against the organisations' official sites.

Run `npm run check` before opening a pull request.

## License

No license has been chosen yet, so by default all rights are reserved. Add a `LICENSE` file (for example MIT) if you want others to be able to reuse the code.

## Deployment

The project includes Vercel configuration in `vercel.json`:

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
