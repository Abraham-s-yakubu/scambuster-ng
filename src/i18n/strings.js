// UI strings. English is the source of truth. The translate() helper and the
// useLanguage() hook are kept so that another language can be added later: add
// a table to STRINGS and its code to LANGUAGES (tests/i18n.test.mjs then checks
// that its keys and {placeholders} match English).

export const LANGUAGES = ['en'];

const en = {
  // Learn path, tabs and lessons
  'tabs.learn': 'Learn',
  'tabs.check': 'Check',
  'tabs.help': 'Help',
  'tabs.you': 'You',
  'tabs.label': 'Main menu',
  'learn.streakTitle': 'Day streak',
  'learn.xpTitle': 'Points earned',
  'learn.nextUp': 'Next up',
  'challenge.title': 'A friend challenged you',
  'challenge.body': 'They got {correct} out of {total}. Can you beat that?',
  'challenge.take': 'Take the challenge',
  'challenge.dismiss': 'Not now',
  'challenge.win': 'You beat your friend: {mine} against {theirs}.',
  'challenge.tie': 'You tied with your friend: {mine} each.',
  'challenge.lose': 'Your friend got {theirs} and you got {mine}. Try again to beat them.',
  'learn.loadFailed': 'Could not load the cases. Check your connection and try again.',
  'learn.practiceAgain': 'Practise again',
  'learn.start': 'Start',
  'learn.cases': '{n} cases',
  'learn.goalDone': 'Done for today. Come back tomorrow to keep your streak.',
  'learn.goalKeep': 'Do a lesson today to keep your {n}-day streak.',
  'learn.goalStart': 'Do a lesson today to start a streak.',
  'learn.unitDone': '{done} of {total} lessons',
  'learn.locked': 'Locked. Get a star in the lesson before it first.',
  'learn.stars': '{n} of 3 stars',
  'learn.noStars': 'No stars yet',
  'learn.practice': 'Free practice',
  'learn.practiceHint': 'Mixed cases from every channel. Counts for your streak.',
  'learn.mix': 'Random mix',
  'learn.mixHint': '{n} cases from every channel',
  'learn.marathon': 'Marathon',
  'learn.marathonHint': '{n} cases, a long session',
  'learn.review': 'Review missed',
  'learn.reviewHint': '{n} cases you got wrong before',
  'round.leave': 'Leave',
  'round.leaveTitle': 'Leave this round?',
  'round.leaveBody': 'Your answers so far will not be saved.',
  'round.stay': 'Keep going',
  'round.leaveYes': 'Leave round',
  'round.progress': 'Case {n} of {total}',
  'round.marked': '{n} marked',
  'lesson.complete': 'Lesson complete',
  'lesson.tryAgain': 'Not quite yet',
  'lesson.summary': '{right} of {total} right.',
  'lesson.needStar': 'Get at least half right to open the next lesson.',
  'lesson.xp': '+{n} points',
  'lesson.continue': 'Next lesson',
  'lesson.retry': 'Try again',
  'lesson.replay': 'Play again',
  'lesson.back': 'Back to Learn',
  'lesson.cases': 'Your cases',
  'you.title': 'You',
  'you.lessons': 'Lessons done',
  'you.stars': 'Stars',
  'you.points': 'Points',
  'you.streak': 'Day streak',
  'you.best': 'Best round score',
  'you.rounds': 'Practice rounds',
  'you.deviceOnly': 'Your progress and streak are saved on this device only. Clearing your browser data will reset them.',
  'you.help': 'Help and guides',
  'you.guide': 'Nigeria safety guide',
  'you.tour': 'How the app works',
  'you.dev': 'Developer mode',
  'you.devHint': 'Show the technical details behind each case.',
  'results.home': 'Back to Learn',

  // Tools bar
  'tools.check': 'Check message',
  'tools.help': 'Been scammed?',

  // Focus bar and round screens
  'case.revisit': 'Missed before',
  'decision.case': 'CASE',
  'decision.shuffle': 'Shuffle',
  'decision.shuffleTitle': 'Shuffle a new set of messages',
  'decision.clue': 'CLUE',
  'decision.clues': 'CLUES',
  'decision.clear': 'Clear marked clues',
  'decision.titleA': 'Would you ',
  'decision.titleEm': 'trust',
  'decision.titleB': ' this message?',
  'decision.intro':
    'Tap the words that look wrong. A correct tap earns points; a wrong tap loses them.',
  'decision.needHint': 'Need a hint?',
  'decision.hint': 'Hint',
  'decision.hide': 'Hide',
  'decision.reportScam': 'Report as Scam',
  'decision.reportScamShort': 'Report Scam',
  'decision.looksSafe': 'Looks Safe to Me',
  'decision.looksSafeShort': 'Looks Safe',
  'decision.quickChecks': 'Quick Checks',
  'decision.q1': 'Verify sender matches the real bank or agency.',
  'decision.q2': 'Hover or tap links to check exact domain spelling.',
  'decision.q3': 'Watch for fake alerts, OTP traps, or upfront fees.',

  'results.intro':
    'Tap a case to see why it was safe or a scam, or start a new round from {n} cases.',
  'results.revisitOne': '1 missed case will come back in a later round',
  'results.revisitMany': '{n} missed cases will come back in later rounds',
  'results.summary': '{right} of {total} right.',
  'results.trust': 'Score',
  'results.correct': 'Correct Calls',
  'results.time': 'Total Time',
  'results.archive': 'Your cases',
  'results.tapRow': 'Tap row to review',
  'results.scam': 'SCAM',
  'results.legit': 'LEGIT',
  'results.flagged': 'FLAGGED {a}/{b}',
  'results.noFlags': 'NO RED FLAGS',
  'results.wrongOne': '{n} WRONG FLAG',
  'results.wrongMany': '{n} WRONG FLAGS',
  'results.passed': 'Passed',
  'results.missed': 'Missed',
  'results.newMix': 'New Random Mix ({n})',
  'results.replay': 'Replay {label}',
  'results.randomMix': 'Random Mix ({n})',
  'results.marathon': 'Marathon ({n})',
  'results.share': 'Challenge a friend',
  'results.copied': 'Copied!',
  'results.copyFailed': 'Copy failed',
  'results.guide': 'Safety Guide',
  'rank.champion': 'Scam-Proof Champion',
  'rank.sharp': 'Sharp Digital Citizen',
  'rank.practice': 'Keep practising',

  // Footer, offline, install
  'offline.banner': 'You’re offline. Practice, the checker and the checklist still work.',
  'footer.title': 'On this device',
  'footer.lowData': 'Low-data mode',
  'footer.lowDataHint':
    'Skips web fonts and animations to save data and battery. Fonts are skipped from the next visit.',
  'footer.stats': 'Share anonymous usage counts',
  'footer.statsHint':
    'Counts which scenarios are missed most so we can improve them. No cookies, no personal data, never your messages.',
  'footer.install': 'Install app',
  'footer.iosHint': 'On iPhone: tap the Share button, then “Add to Home Screen”.',
  'footer.offlineReady': 'Saved on this device. Works offline.',

  // Shared
  'common.close': 'Close',

  // Message checker
  'check.eyebrow': 'RED-FLAG CHECKER',
  'check.title': 'Check a message',
  'check.desc':
    'Paste a suspicious SMS, WhatsApp message or email. We look for common scam warning signs.',
  'check.placeholder': 'Paste the message text here…',
  'check.run': 'Check it',
  'check.clear': 'Clear',
  'check.example': 'Try an example',
  'check.exampleText':
    'Dear customer, your account will be blocked today. Verify your BVN and send the OTP at http://gtbank-secure.xyz/verify within 24 hours.',
  'check.privacy': 'Checked on your device only. Nothing is uploaded or saved.',
  'check.found': 'Warning signs found ({n})',
  'check.matched': 'Matched:',
  'check.disclaimer':
    'Automatic checks miss things. When in doubt, don’t click, don’t reply, and verify through the official app or number.',
  'check.sentAlready': 'Already sent money or details?',
  'check.openHelp': 'See what to do now',
  'check.level.high.title': 'Very likely a scam',
  'check.level.high.body':
    'Several strong warning signs. Don’t click, reply or pay. Verify through the official app or number.',
  'check.level.medium.title': 'Looks suspicious',
  'check.level.medium.body':
    'Some warning signs. Don’t act on it until you have verified it another way.',
  'check.level.low.title': 'A few warning signs',
  'check.level.low.body':
    'Not conclusive on its own, but take care and double-check the sender.',
  'check.level.none.title': 'No common red flags found',
  'check.level.none.body':
    'That does not prove it is safe — scammers change tactics. If money, codes or personal details are involved, verify through the official app or number.',
  'check.rule.call_forward.label': 'Asks you to dial a call-forwarding code',
  'check.rule.call_forward.why':
    'Codes like *21*number# send your calls to the scammer, who can then answer verification calls meant for you. Banks never ask you to dial these.',
  'check.rule.ask_secret.label': 'Asks for your OTP, PIN, BVN or password',
  'check.rule.ask_secret.why':
    'Real banks and agencies never ask you to send or read these out. Anyone who does is trying to get into your account.',
  'check.rule.upfront_fee.label': 'Asks for an upfront fee',
  'check.rule.upfront_fee.why':
    'Real jobs, loans, grants, visas and deliveries don’t ask you to pay a “processing” or “clearance” fee first.',
  'check.rule.prize.label': 'Promises a prize, grant or freebie',
  'check.rule.prize.why':
    'Unexpected winnings and free money are the bait. You can’t win a contest you never entered.',
  'check.rule.refund_mistake.label': '“Sent by mistake, please refund” story',
  'check.rule.refund_mistake.why':
    'Fake alerts or receipts are used to pressure you into sending real money back. Check your own bank app, not the message.',
  'check.rule.invest.label': 'Guaranteed returns or money doubling',
  'check.rule.invest.why':
    'No legitimate investment guarantees big, fast returns. This is the pattern of Ponzi and crypto-doubling schemes.',
  'check.rule.link.label': 'Suspicious link',
  'check.rule.link.why':
    'Check where a link really leads before you tap it. When unsure, open the official app or type the website yourself.',
  'check.link.shortener': '{host} is a shortened link, so you can’t see where it goes',
  'check.link.ip': '{host} is a raw IP address, not a normal website name',
  'check.link.cheap_tld': '{host} ends in a domain type scammers often use',
  'check.link.http': '{host} is not using a secure (https) connection',
  'check.link.lookalike': '{host} resembles a known brand name but may not be theirs',
  'check.rule.threat.label': 'Threatens to block, close or arrest',
  'check.rule.threat.why':
    'Fear is used to make you act before thinking. Real institutions give proper notice and don’t threaten you by SMS or WhatsApp.',
  'check.rule.asks_money.label': 'Asks you to send money',
  'check.rule.asks_money.why':
    'Be extra careful with any transfer request, especially from someone you can’t verify in person or by a number you trust.',
  'check.rule.urgency.label': 'Pressure to act fast',
  'check.rule.urgency.why':
    'Scammers rush you so you won’t verify. A real problem can wait five minutes while you check.',
  'check.rule.forward_chain.label': 'Asks you to forward it to many people',
  'check.rule.forward_chain.why':
    'Forward chains spread hoaxes and scam links. Genuine offers don’t need you to forward them to ten groups.',
  'check.rule.secrecy.label': 'Tells you to keep it secret',
  'check.rule.secrecy.why':
    'Secrecy stops friends and family from warning you. Always talk to someone you trust.',
  'check.rule.no_verify.label': 'Tells you not to call or verify',
  'check.rule.no_verify.why':
    'Discouraging checks is a classic business-email scam move. Confirm using a number you already have.',
  'check.rule.bank_change.label': 'Changed bank details or a new account',
  'check.rule.bank_change.why':
    'This is how payments get redirected. Confirm any account change by phone, on a number you already had, before paying.',
  'check.rule.job_bait.label': 'Too-good-to-be-true job offer',
  'check.rule.job_bait.why':
    'Easy money, no experience, visa sponsorship, and then a “fee”. Check the employer on its official website.',
  'check.rule.emergency_story.label': 'Someone “you know” on a new number in trouble',
  'check.rule.emergency_story.why':
    'Scammers pose as a child or friend with a broken phone, an accident or an arrest. Hang up and call them on the number you already have.',
  'check.rule.app_update.label': 'Pushes an app update or file download',
  'check.rule.app_update.why':
    'Real banks update their apps through the official app store. A message telling you to install from a link can install spyware.',
  'check.rule.email_password.label': 'Asks you to sign in with your email password',
  'check.rule.email_password.why':
    'Documents and shared files do not need your email password. This is how email accounts get stolen.',
  'check.rule.ussd.label': 'Asks you to dial a USSD code',
  'check.rule.ussd.why':
    'Only dial codes you know belong to your bank or network. Scammers can use codes to move money or hijack your line.',

  // "I've been scammed" guide
  'help.eyebrow': 'ACT FAST',
  'help.title': 'If you’ve been scammed',
  'help.intro':
    'It is not your fault — scammers are professionals. Work through these steps; the first three matter most. Tick each one off as you go.',
  'help.progress': '{done} of {total} done',
  'help.s1.title': 'Stop all payments',
  'help.s1.body':
    'Don’t send any more money, codes or documents — even if they promise a refund or threaten you.',
  'help.s2.title': 'Call your bank or fintech now',
  'help.s2.body':
    'Use the number on the back of your card or in their official app or website, not a number the scammer gave you. Ask them to block your card, freeze the account and flag or recall the transfer.',
  'help.s3.title': 'Secure your accounts',
  'help.s3.body':
    'Change passwords and PINs — banking apps, email and WhatsApp first. Turn on two-step verification and log out of other devices.',
  'help.s4.title': 'Check your phone line',
  'help.s4.body':
    'If you dialled a code that forwards calls, or your SIM suddenly lost network for no reason, call your network provider straight away. It can be call-forwarding or SIM-swap fraud.',
  'help.s5.title': 'Save the evidence',
  'help.s5.body':
    'Screenshot the chat, sender number, account number, links and receipts. Don’t delete the conversation.',
  'help.s6.title': 'Report it',
  'help.s6.body': 'Use the official channels below and share everything you saved.',
  'help.s7.title': 'Beware of “recovery” offers',
  'help.s7.body':
    'Anyone who contacts you offering to get your money back for a fee is usually a second scammer.',
  'help.s8.title': 'Warn people you know',
  'help.s8.body':
    'Tell family and friends what happened and don’t forward the scammer’s links. It may stop the next victim.',
  'help.channels': 'Where to report',
  'help.verified': 'Contacts last checked {date}. Always confirm on the official website.',
  'help.ch.bank.name': 'Your bank or fintech',
  'help.ch.bank.desc':
    'Report here first, and straight away for fraud. Use the number on your card or in the official app.',
  'help.ch.cbn.name': 'CBN Consumer Protection Department',
  'help.ch.cbn.desc':
    'If your bank doesn’t resolve it in time (about two weeks, or 30 days for some complaints), escalate to the CBN and include proof that you reported to your bank first.',
  'help.ch.npf.name': 'Police Cybercrime Centre (NPF-NCCC)',
  'help.ch.npf.desc':
    'File an online cybercrime report. Use this address; the old incb.npf.gov.ng site has been retired.',
  'help.ch.efcc.name': 'EFCC (Eagle Eye)',
  'help.ch.efcc.desc':
    'Report financial crime and fraud through the EFCC’s Eagle Eye app or its website.',
  'help.ch.ncc.name': 'NCC (telecoms)',
  'help.ch.ncc.desc':
    'Call 622 (toll-free) to report illegal telemarketing, spam messages and other telecom problems. Text STOP to 2442 to block promotional SMS.',
  'help.checkCta': 'Not sure it’s a scam? Check a message',

  // Tutorial
  'tut.skipAria': 'Skip tutorial',
  'tut.goTo': 'Go to tutorial step {n}',
  'tut.skip': 'Skip',
  'tut.back': 'Back',
  'tut.next': 'Next',
  'tut.start': 'Start Training',
  'tut.s1.badge': '01 / SAFE SANDBOX',
  'tut.s1.title': 'Practise on realistic messages',
  'tut.s1.desc': 'Learn in short lessons: WhatsApp, texts, email, websites and phone calls, from easy to tricky. Everything runs in a safe simulator, so nothing can charge you or open a real scam site.',
  'tut.s2.badge': '02 / SPOT CLUES',
  'tut.s2.title': 'Tap suspicious text, senders, or links',
  'tut.s2.desc': 'Spot something fishy? Tap any suspicious phrase or the sender name/number inside the screen to mark it as a clue for bonus points. Tap a link to see where it truly leads, then use the small flag beside it to mark it. Wrong flags cancel out correct ones.',
  'tut.s3.badge': '03 / MAKE YOUR CALL',
  'tut.s3.title': 'Report Scam or Looks Safe',
  'tut.s3.desc': 'Not every message is a trap—some are genuine bank or delivery alerts! Make your call to read a plain-English breakdown, or turn on Developer mode in the You tab to see the technical details.',
  'tut.s3.tip': 'Tip: Need a nudge? Tap “HINT” anytime before deciding.',
  'tut.s4.badge': '04 / CHECK REAL MESSAGES',
  'tut.s4.title': 'Got a suspicious message in real life?',
  'tut.s4.desc': 'Tap “Check” at the bottom of the screen, paste the SMS, WhatsApp message or email, and see which scam warning signs it has and why. It runs on your phone only — nothing is uploaded.',
  'tut.s5.badge': '05 / WHEN IT HAPPENS',
  'tut.s5.title': 'Been scammed? Help is one tap away',
  'tut.s5.desc': 'Tap “Help” at the bottom of the screen for a tick-off checklist and the official places to report: your bank, CBN, Police cybercrime, EFCC and NCC.',
};

export const STRINGS = { en };

/** Replaces {name} placeholders. Unknown placeholders are left untouched. */
export function format(template, params) {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match
  );
}

export function translate(lang, key, params) {
  const table = STRINGS[lang] || STRINGS.en;
  const template = table[key] ?? STRINGS.en[key] ?? key;
  return format(template, params);
}
