// UI strings. English is the source of truth; every other language must have
// exactly the same keys and the same {placeholders} (tests/i18n.test.mjs
// enforces this). Missing keys fall back to English at runtime.
//
// Nigerian Pidgin (pcm) is a first draft: please have native speakers review
// it, and improve it via pull requests. Practice scenarios, the Safety Guide
// and the tutorial are still English only.

export const LANGUAGES = ['en', 'pcm'];

const en = {
  // Navbar
  'nav.trust': 'Trust',
  'nav.tour': 'Tour',
  'nav.tourTitle': 'How to Play Tutorial',
  'nav.guide': 'Guide',
  'nav.guideTitle': 'Nigeria Digital Safety Guide',
  'nav.timeTitle': 'Time spent on current message',
  'nav.case': 'CASE',
  'nav.flash': 'FLASH',
  'nav.ticker':
    'Verify senders, hover or tap links to check true domains, and never share 6-digit OTPs — stay scam-proof across Nigeria.',

  // Tools bar
  'tools.check': 'Check message',
  'tools.help': 'Been scammed?',
  'tools.langTo': 'Pidgin',
  'tools.langAria': 'Switch the app to Nigerian Pidgin',
  'tools.partial': '',

  // Focus bar and round screens
  'focus.label': 'Focus:',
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
    'Tap any suspicious phrase, sender, or address bar inside the screen to flag clues for bonus Trust points. Wrong flags cancel out correct ones.',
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

  'results.cases': '{label} · {n} CASES',
  'results.best': 'BEST: {n}/100',
  'results.intro':
    'Click any case below to inspect why it was safe or a scam, or start a fresh mix from our {n}-case archive.',
  'results.trust': 'Trust Score',
  'results.correct': 'Correct Calls',
  'results.time': 'Total Time',
  'results.archive': 'Case-by-Case Archive',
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
  'results.share': 'Share Score',
  'results.copied': 'Copied!',
  'results.copyFailed': 'Copy failed',
  'results.guide': 'Safety Guide',
  'rank.champion': 'Scam-Proof Champion',
  'rank.sharp': 'Sharp Digital Citizen',
  'rank.practice': 'Good Practice — Keep Going!',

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
  'tut.s1.title': 'Inspect realistic messages & calls',
  'tut.s1.desc': 'You will see real-world Nigerian SMS, WhatsApp chats, emails, web portals, and bank fraud calls. Everything runs inside a safe simulator—nothing can charge you or open real scam sites.',
  'tut.s2.badge': '02 / SPOT CLUES',
  'tut.s2.title': 'Tap suspicious text, senders, or links',
  'tut.s2.desc': 'Spot something fishy? Tap any suspicious phrase or the sender name/number inside the screen to mark it as a clue for bonus Trust points. Tap a link to see where it truly leads, then use the small flag beside it to mark it. Wrong flags cancel out correct ones.',
  'tut.s3.badge': '03 / MAKE YOUR CALL',
  'tut.s3.title': 'Report Scam or Looks Safe',
  'tut.s3.desc': 'Not every message is a trap—some are genuine bank or delivery alerts! Make your call to read a plain-English breakdown, or toggle Dev Mode anytime to inspect technical forensics.',
  'tut.s3.tip': 'Tip: Need a nudge? Tap “HINT” anytime before deciding.',
  'tut.s4.badge': '04 / CHECK REAL MESSAGES',
  'tut.s4.title': 'Got a suspicious message in real life?',
  'tut.s4.desc': 'Tap “Check message” under the top bar, paste the SMS, WhatsApp message or email, and see which scam warning signs it has and why. It runs on your phone only — nothing is uploaded.',
  'tut.s5.badge': '05 / WHEN IT HAPPENS',
  'tut.s5.title': 'Been scammed? Help is one tap away',
  'tut.s5.desc': 'Tap the red “Been scammed?” button for a tick-off checklist and the official places to report: your bank, CBN, Police cybercrime, EFCC and NCC. Prefer Pidgin? Use the language button on the same bar.',
};

const pcm = {
  'nav.trust': 'Trust',
  'nav.tour': 'Tour',
  'nav.tourTitle': 'How to play',
  'nav.guide': 'Guide',
  'nav.guideTitle': 'Nigeria Digital Safety Guide',
  'nav.timeTitle': 'Time wey you don spend for dis message',
  'nav.case': 'CASE',
  'nav.flash': 'FLASH',
  'nav.ticker':
    'Confam who send di message, check di link well, and no ever share your 6-digit OTP — make scam no catch you for Naija.',

  'tools.check': 'Check message',
  'tools.help': 'Dem don scam you?',
  'tools.langTo': 'English',
  'tools.langAria': 'Switch di app to English',
  'tools.partial': 'Di practice messages and guides still dey English for now.',

  'focus.label': 'Wetin you wan practice:',
  'decision.case': 'CASE',
  'decision.shuffle': 'Change dem',
  'decision.shuffleTitle': 'Bring new set of messages',
  'decision.clue': 'CLUE',
  'decision.clues': 'CLUES',
  'decision.clear': 'Remove di clues wey you mark',
  'decision.titleA': 'You go ',
  'decision.titleEm': 'trust',
  'decision.titleB': ' dis message?',
  'decision.intro':
    'Tap any phrase, sender or address bar wey you no gree with, so you fit get bonus Trust points. If you mark wrong thing, e go cancel di correct ones.',
  'decision.needHint': 'You need small help?',
  'decision.hint': 'Hint',
  'decision.hide': 'Hide',
  'decision.reportScam': 'Na Scam',
  'decision.reportScamShort': 'Na Scam',
  'decision.looksSafe': 'E Look Safe',
  'decision.looksSafeShort': 'E Safe',
  'decision.quickChecks': 'Quick Checks',
  'decision.q1': 'Confam say di sender na di real bank or agency.',
  'decision.q2': 'Check di link well — look how dem spell di domain.',
  'decision.q3': 'Watch out for fake alert, OTP wahala, or money wey dem go ask you pay first.',

  'results.cases': '{label} · {n} CASES',
  'results.best': 'BEST: {n}/100',
  'results.intro':
    'Click any case for under to see why e be scam or why e dey safe, or start new mix from our {n} cases.',
  'results.trust': 'Trust Score',
  'results.correct': 'Correct Answers',
  'results.time': 'Total Time',
  'results.archive': 'All Di Cases',
  'results.tapRow': 'Tap any one to review',
  'results.scam': 'SCAM',
  'results.legit': 'LEGIT',
  'results.flagged': 'YOU MARK {a}/{b}',
  'results.noFlags': 'NO RED FLAG',
  'results.wrongOne': '{n} WRONG MARK',
  'results.wrongMany': '{n} WRONG MARKS',
  'results.passed': 'Pass',
  'results.missed': 'Miss',
  'results.newMix': 'New Random Mix ({n})',
  'results.replay': 'Play {label} again',
  'results.randomMix': 'Random Mix ({n})',
  'results.marathon': 'Marathon ({n})',
  'results.share': 'Share Score',
  'results.copied': 'E don copy!',
  'results.copyFailed': 'Copy no work',
  'results.guide': 'Safety Guide',
  'rank.champion': 'Scam-Proof Champion',
  'rank.sharp': 'Sharp Digital Citizen',
  'rank.practice': 'Good Practice — Keep Am Up!',

  'common.close': 'Close',

  'check.eyebrow': 'RED-FLAG CHECKER',
  'check.title': 'Check message',
  'check.desc':
    'Paste di SMS, WhatsApp message or email wey dey worry you. We go look for common scam signs.',
  'check.placeholder': 'Paste di message here…',
  'check.run': 'Check am',
  'check.clear': 'Clear',
  'check.example': 'Try example',
  'check.exampleText':
    'Dear customer, your account will be blocked today. Verify your BVN and send the OTP at http://gtbank-secure.xyz/verify within 24 hours.',
  'check.privacy': 'Di check dey happen for your phone only. We no dey upload or save anything.',
  'check.found': 'Warning signs wey we see ({n})',
  'check.matched': 'Wetin match:',
  'check.disclaimer':
    'Automatic check fit miss things. If you no sure, no click, no reply, and confam am through di official app or number.',
  'check.sentAlready': 'You don send money or details already?',
  'check.openHelp': 'See wetin to do now',
  'check.level.high.title': 'E fit be scam well well',
  'check.level.high.body':
    'E get plenty strong warning signs. No click, reply or pay. Confam am through di official app or number.',
  'check.level.medium.title': 'E dey suspicious',
  'check.level.medium.body':
    'E get some warning signs. No do anything until you don confam am another way.',
  'check.level.low.title': 'Small warning signs dey',
  'check.level.low.body': 'E no too clear, but be careful and check di sender again.',
  'check.level.none.title': 'We no see common red flags',
  'check.level.none.body':
    'Dat one no mean say e safe — scammers dey change style. If na money, code or your personal details dey involve, confam am through di official app or number.',
  'check.rule.call_forward.label': 'E dey ask you dial code wey go forward your calls',
  'check.rule.call_forward.why':
    'Code like *21*number# go dey send your calls go di scammer, wey fit answer verification calls wey suppose reach you. Bank no dey ask you dial dis kain code.',
  'check.rule.ask_secret.label': 'E dey ask for your OTP, PIN, BVN or password',
  'check.rule.ask_secret.why':
    'Real bank or agency no dey ask make you send or read dem out. Anybody wey ask, e wan enter your account.',
  'check.rule.upfront_fee.label': 'E dey ask you pay money first',
  'check.rule.upfront_fee.why':
    'Real job, loan, grant, visa or delivery no dey ask you pay “processing” or “clearance” money first.',
  'check.rule.prize.label': 'E dey promise prize, grant or free money',
  'check.rule.prize.why':
    'Prize wey you no expect and free money na bait. You no fit win competition wey you no enter.',
  'check.rule.refund_mistake.label': '“I send am by mistake, abeg refund me” story',
  'check.rule.refund_mistake.why':
    'Dem dey use fake alert or receipt pressure you to send real money back. Check your own bank app, no check di message.',
  'check.rule.invest.label': 'Dem dey promise sure profit or double money',
  'check.rule.invest.why':
    'No real investment dey guarantee big profit quick quick. Na so Ponzi and crypto-doubling scam dey be.',
  'check.rule.link.label': 'Link wey dey suspicious',
  'check.rule.link.why':
    'Check where di link dey go before you tap am. If you no sure, open di official app or type di website yourself.',
  'check.link.shortener': '{host} na short link, so you no fit see where e dey go',
  'check.link.ip': '{host} na IP address, e no be normal website name',
  'check.link.cheap_tld': '{host} end with domain type wey scammers dey use plenty',
  'check.link.http': '{host} no dey use secure (https) connection',
  'check.link.lookalike': '{host} resemble one popular brand name but e fit no be dem own',
  'check.rule.threat.label': 'E dey threaten say dem go block, close or arrest you',
  'check.rule.threat.why':
    'Dem dey use fear make you act before you think. Real institution dey give proper notice and no dey threaten person by SMS or WhatsApp.',
  'check.rule.asks_money.label': 'E dey ask you send money',
  'check.rule.asks_money.why':
    'Hold body for any transfer request, especially if you no fit confam di person face to face or by number wey you trust.',
  'check.rule.urgency.label': 'Dem dey rush you',
  'check.rule.urgency.why':
    'Scammers dey rush you so you no go confam. Real wahala fit wait five minutes make you check.',
  'check.rule.forward_chain.label': 'E dey ask you forward am to plenty people',
  'check.rule.forward_chain.why':
    'Forward chain dey spread hoax and scam link. Real offer no need make you forward am to ten groups.',
  'check.rule.secrecy.label': 'E dey tell you keep am secret',
  'check.rule.secrecy.why':
    'Dem dey tell you keep am secret so nobody go warn you. Always talk to person wey you trust.',
  'check.rule.no_verify.label': 'E dey tell you no call or confam',
  'check.rule.no_verify.why':
    'Anybody wey no gree make you confam dey do scam. Call di number wey you already get.',
  'check.rule.bank_change.label': 'New account number or changed bank details',
  'check.rule.bank_change.why':
    'Na so dem dey redirect payment. Confam any account change by phone, use number wey you already get, before you pay.',
  'check.rule.job_bait.label': 'Job offer wey sweet pass',
  'check.rule.job_bait.why':
    'Easy money, no experience, visa sponsorship — then dem go ask for “fee”. Check di company for dem official website.',
  'check.rule.ussd.label': 'E dey ask you dial USSD code',
  'check.rule.ussd.why':
    'Dial only di code wey you know say na your bank or network own. Scammers fit use code move money or hijack your line.',

  'help.eyebrow': 'MOVE FAST',
  'help.title': 'If dem don scam you',
  'help.intro':
    'No be your fault — scammers na professionals. Follow dis steps; di first three pass. Tick each one as you finish am.',
  'help.progress': '{done} of {total} don finish',
  'help.s1.title': 'Stop to pay anything',
  'help.s1.body':
    'No send any more money, code or document — even if dem promise refund or dem threaten you.',
  'help.s2.title': 'Call your bank or fintech now now',
  'help.s2.body':
    'Use di number wey dey di back of your card or inside dem official app or website, no use number wey di scammer give you. Ask dem to block your card, freeze di account and flag or recall di transfer.',
  'help.s3.title': 'Secure your accounts',
  'help.s3.body':
    'Change your password and PIN — banking app, email and WhatsApp first. Turn on two-step verification and log out of all other devices.',
  'help.s4.title': 'Check your phone line',
  'help.s4.body':
    'If you dial code wey dey forward calls, or your SIM just lose network for no reason, call your network provider sharp sharp. E fit be call-forwarding or SIM-swap fraud.',
  'help.s5.title': 'Keep di evidence',
  'help.s5.body':
    'Screenshot di chat, di sender number, account number, links and receipts. No delete di conversation.',
  'help.s6.title': 'Report am',
  'help.s6.body': 'Use di official channels for under and give dem everything wey you keep.',
  'help.s7.title': 'Watch out for “recovery” offer',
  'help.s7.body':
    'Anybody wey contact you say dem go get your money back if you pay fee, na usually another scammer.',
  'help.s8.title': 'Warn di people wey you know',
  'help.s8.body':
    'Tell family and friends wetin happen and no forward di scammer links. E fit stop di next person.',
  'help.channels': 'Where to report',
  'help.verified': 'We last check dis contacts for {date}. Always confam for di official website.',
  'help.ch.bank.name': 'Your bank or fintech',
  'help.ch.bank.desc':
    'Report here first, and sharp sharp if na fraud. Use di number wey dey your card or di official app.',
  'help.ch.cbn.name': 'CBN Consumer Protection Department',
  'help.ch.cbn.desc':
    'If your bank no solve am for time (about two weeks, or 30 days for some complaints), escalate to CBN and add proof say you don report to your bank first.',
  'help.ch.npf.name': 'Police Cybercrime Centre (NPF-NCCC)',
  'help.ch.npf.desc':
    'File cybercrime report online. Use dis address; dem don close di old incb.npf.gov.ng site.',
  'help.ch.efcc.name': 'EFCC (Eagle Eye)',
  'help.ch.efcc.desc':
    'Report financial crime and fraud through EFCC Eagle Eye app or dem website.',
  'help.ch.ncc.name': 'NCC (telecoms)',
  'help.ch.ncc.desc':
    'Call 622 (toll-free) to report illegal telemarketing, spam messages and other telecom wahala. Text STOP to 2442 to block promotional SMS.',
  'help.checkCta': 'You no sure say na scam? Check message',

  // Tutorial
  'tut.skipAria': 'Skip tutorial',
  'tut.goTo': 'Go to step {n}',
  'tut.skip': 'Skip',
  'tut.back': 'Go back',
  'tut.next': 'Next',
  'tut.start': 'Start Training',
  'tut.s1.badge': '01 / SAFE SANDBOX',
  'tut.s1.title': 'Look real-life messages and calls',
  'tut.s1.desc': 'You go see real Naija SMS, WhatsApp chat, email, web portal and bank fraud calls. Everything dey inside safe simulator — nothing fit charge you or open real scam site.',
  'tut.s2.badge': '02 / SPOT CLUES',
  'tut.s2.title': 'Tap any text, sender or link wey no sit well',
  'tut.s2.desc': 'You see something wey no clear? Tap di phrase or di sender name/number inside di screen to mark am as clue and get bonus Trust points. Tap link to see where e really dey go, then use di small flag beside am to mark am. Wrong marks go cancel di correct ones.',
  'tut.s3.badge': '03 / MAKE YOUR CALL',
  'tut.s3.title': 'Na Scam or E Look Safe',
  'tut.s3.desc': 'No be every message na trap — some na real bank or delivery alert! Make your call to read simple explanation, or turn on Dev Mode anytime to see di technical details.',
  'tut.s3.tip': 'Tip: You need small help? Tap “HINT” before you decide.',
  'tut.s4.badge': '04 / CHECK REAL MESSAGES',
  'tut.s4.title': 'Message dey worry you for real life?',
  'tut.s4.desc': 'Tap “Check message” under di top bar, paste di SMS, WhatsApp message or email, and see which scam warning signs e get and why. E dey work for your phone only — we no dey upload anything.',
  'tut.s5.badge': '05 / WHEN IT HAPPENS',
  'tut.s5.title': 'Dem don scam you? Help dey one tap away',
  'tut.s5.desc': 'Tap di red “Dem don scam you?” button for checklist wey you go tick and di official places to report: your bank, CBN, Police cybercrime, EFCC and NCC. You prefer English? Use di language button for di same bar.',
};

export const STRINGS = { en, pcm };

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
