# ScamBuster NG

ScamBuster NG is an interactive browser-based simulator for practicing how to spot digital scams. It presents realistic Nigerian WhatsApp, SMS, email, web portal, and voice-call scenarios, then asks users to classify each message and flag suspicious clues.

**Live app:** https://scambuster-ng.vercel.app

## Features

- Practice scenarios across WhatsApp, SMS, voice calls, email, and web portals
- Random mixed rounds or focused practice by channel
- Interactive clue tagging for suspicious senders, phrases, links, and domains
- Immediate feedback with explanations and red flags
- Trust score, completion time, streak-free round history, and rank results
- Optional analyst and safety-guide panels
- Hints and case-by-case review after each round
- Responsive desktop and mobile layouts
- Browser-local progress and tutorial preferences
- Shareable end-of-round summaries

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Lucide React
- Local JSON scenario data

## Getting Started

### Prerequisites

- Node.js 20.19 or newer (or 22.12+), as required by Vite 7
- npm

### Installation

```bash
git clone https://github.com/Abraham-s-yakubu/scambuster-ng.git
cd scambuster-ng
npm install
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
npm test           # unit tests for scoring and deck building
npm run check      # validate + test + production build
```

The same checks run in GitHub Actions on every pull request.

## Project Structure

```text
src/
├── App.jsx                  # Application state, handlers and round flow
├── components/             # Simulators, modals, and screen sections (FocusBar,
│                           #   ResultsScreen, DecisionPanel, MobileActionBar)
├── data/
│   └── scenarios.json      # Scam and legitimate training scenarios
├── hooks/                  # Shared hooks (dialog focus management)
├── utils/
│   ├── deck.js             # Practice filters and randomized, balanced deck selection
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

## Disclaimer

All scenarios are fictional training examples. Brand names (banks, fintechs, telecoms, couriers) appear only to show how scammers impersonate them; the organisations are not affiliated with this project and did not write these messages. Sender numbers and account numbers are dummy patterns (for example `+234 803 000 1111`). The only real figures are official contact lines marked as such in the "safe" scenarios, and they should be re-checked against each organisation's website from time to time.

## Data and Privacy

ScamBuster NG runs entirely in the browser. It does not require an API or backend.

The app stores only:

- The tutorial completion flag
- Seen scenario IDs
- Best score and completed round count

This data is saved in `localStorage` on the current browser and can be removed by clearing the site's browser data.

## Deployment

The project includes Vercel configuration in `vercel.json`:

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
