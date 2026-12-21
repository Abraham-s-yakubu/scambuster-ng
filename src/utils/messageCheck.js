// Rule-based red-flag checker for pasted messages. Pure JS, runs offline.
//
// This is a teaching aid, not a scam detector: it looks for common warning
// signs and can never prove a message is safe. The UI says so.

const RULE_WEIGHTS = {
  call_forward: 50,
  ask_secret: 45,
  upfront_fee: 40,
  prize: 30,
  refund_mistake: 30,
  invest: 30,
  link: 30,
  threat: 25,
  asks_money: 20,
  urgency: 20,
  forward_chain: 20,
  secrecy: 15,
  no_verify: 25,
  bank_change: 25,
  job_bait: 15,
  ussd: 15,
  emergency_story: 25,
  app_update: 20,
  email_password: 30,
};

export const LEVELS = { HIGH: 'high', MEDIUM: 'medium', LOW: 'low', NONE: 'none' };

const SECRET_VERBS =
  'send|share|give|provide|reply(?: with)?|forward|tell|confirm|verify|enter|submit|update|input|type|disclose|read out|call out';
const SECRET_THINGS =
  'otp|one[- ]?time (?:password|code|pin)|verification code|security code|secret code|6[- ]?digit code|pin|bvn|nin|cvv|card number|card details|password|token|atm pin';
const NEGATION = /\b(never|not|don'?t|dont|cannot|can'?t|won'?t|nobody|no one)\b/i;

const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'ow.ly',
  'goo.gl', 'shorturl.at', 'bit.do', 'buff.ly', 'tiny.cc',
]);
const CHEAP_TLDS = new Set([
  'xyz', 'top', 'click', 'icu', 'vip', 'buzz', 'cyou', 'tk', 'ml', 'ga', 'cf', 'gq',
]);
const URL_TLDS =
  'com|net|org|ng|co|info|xyz|top|click|link|site|online|club|icu|live|app|me|io|ly|gl|cc|tk|ml|ga|cf|gq|biz|us|uk|ws|vip|shop|store|buzz|cyou|work|support|help|finance|bank|cash|loan|page|gov|edu';
const BRANDS = [
  'gtbank', 'zenith', 'accessbank', 'firstbank', 'uba', 'opay', 'palmpay',
  'moniepoint', 'kuda', 'cbn', 'mtn', 'airtel', 'nnpc', 'jamb', 'waec', 'dhl',
  'netflix', 'microsoft', 'paypal', 'whatsapp', 'facebook', 'instagram', 'nipost', 'firs',
];
const SECOND_LEVEL = new Set(['com', 'co', 'gov', 'org', 'net', 'edu']);

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

function excerpt(text, index, length) {
  const raw = text.slice(index, index + length).replace(/\s+/g, ' ').trim();
  return raw.length > 60 ? `${raw.slice(0, 57)}...` : raw;
}

/** Collects regex hits, returning short excerpts of what matched. */
function collect(text, regex) {
  const re = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`);
  const out = [];
  let m = re.exec(text);
  while (m) {
    out.push(excerpt(text, m.index, m[0].length));
    if (m[0].length === 0) re.lastIndex += 1;
    m = re.exec(text);
  }
  return out;
}

function findSecretRequests(text) {
  const re = new RegExp(`\\b(?:${SECRET_VERBS})\\b[^.!?\\n,;]{0,50}?\\b(?:${SECRET_THINGS})\\b`, 'gi');
  const out = [];
  let m = re.exec(text);
  while (m) {
    const before = text.slice(0, m.index);
    const clauseStart = Math.max(
      before.lastIndexOf('.'), before.lastIndexOf('!'), before.lastIndexOf('?'),
      before.lastIndexOf('\n'), before.lastIndexOf(';'), before.lastIndexOf(',')
    ) + 1;
    const prefix = before.slice(clauseStart);
    const negated = NEGATION.test(prefix) || /\bno\s*$/i.test(prefix);
    if (!negated) out.push(excerpt(text, m.index, m[0].length));
    m = re.exec(text);
  }
  return out;
}

function registrableLabel(host) {
  const labels = host.split('.');
  if (labels.length >= 3 && labels[labels.length - 1].length === 2 && SECOND_LEVEL.has(labels[labels.length - 2])) {
    return labels[labels.length - 3];
  }
  return labels.length >= 2 ? labels[labels.length - 2] : labels[0];
}

function findLinkIssues(text) {
  const re = new RegExp(
    `((?:https?:\\/\\/)?(?:www\\.)?(?:[a-z0-9-]+\\.)+(?:${URL_TLDS})\\b(?:\\/[^\\s]*)?|(?:https?:\\/\\/)?\\d{1,3}(?:\\.\\d{1,3}){3}(?:\\/[^\\s]*)?)`,
    'gi'
  );
  const issues = [];
  let m = re.exec(text);
  while (m) {
    // Skip matches glued to a preceding character (e-mail addresses, odd tokens).
    // Done by hand instead of a lookbehind, which older iOS/WebViews can't parse.
    if (m.index > 0 && /[@\w.-]/.test(text[m.index - 1])) {
      m = re.exec(text);
      continue;
    }
    const raw = m[1].replace(/[),.;:!?]+$/, '');
    const hasHttp = /^http:\/\//i.test(raw);
    const host = raw.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#]/)[0].toLowerCase();
    const tld = host.split('.').pop();
    const found = [];
    if (SHORTENERS.has(host)) found.push('shortener');
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) found.push('ip');
    if (CHEAP_TLDS.has(tld)) found.push('cheap_tld');
    if (hasHttp) found.push('http');
    const tokens = host.split(/[.-]/);
    const brand = BRANDS.find((b) => tokens.includes(b));
    const misspelt = BRANDS.some(
      (b) => b.length >= 7 && tokens.some((t) => t !== b && Math.abs(t.length - b.length) <= 2 && editDistance(t, b) <= 2)
    );
    if ((brand && (host.includes('-') || registrableLabel(host) !== brand)) || misspelt) found.push('lookalike');
    found.forEach((issue) => issues.push({ host, issue }));
    m = re.exec(text);
  }
  return issues;
}

const MONEY = '(?:₦|ngn\\s?|naira\\s?|\\bN)\\s?\\d';

const RULES = [
  { id: 'call_forward', test: (t) => collect(t, /\*{1,2}(?:21|61|62|67|401)\*\d+/i) },
  { id: 'ask_secret', test: findSecretRequests },
  {
    id: 'upfront_fee',
    test: (t) =>
      collect(
        t,
        /\b(?:processing|registration|clearance|activation|delivery|release|insurance|admin(?:istrative)?|verification|application|commitment|unlock|tax|customs|logistics) (?:fee|charge|payment)s?\b/i
      ),
  },
  {
    id: 'prize',
    test: (t) =>
      collect(
        t,
        /\b(?:congratulations?|you (?:have |'ve |just )?won|winner|lottery|jackpot|(?:cash|government|fg) grant|claim your (?:prize|reward|gift|grant|bonus)|free (?:data|airtime|money)|palliative|shortlisted)\b/i
      ),
  },
  {
    id: 'refund_mistake',
    test: (t) =>
      /\b(?:by mistake|wrongly (?:sent|credited|transferred)|wrong transfer|mistakenly)\b/i.test(t) &&
      /\b(?:refund|return|send (?:it )?back|transfer (?:it )?back)\b/i.test(t)
        ? collect(t, /\b(?:by mistake|wrongly (?:sent|credited|transferred)|wrong transfer|mistakenly)\b/i)
        : [],
  },
  {
    id: 'invest',
    test: (t) =>
      collect(
        t,
        /\b(?:double your|guaranteed (?:returns?|profit)|\d+% (?:daily|weekly|monthly|profit|returns?)|daily returns?|risk[- ]free|investment (?:plan|opportunity)|crypto (?:investment|signals?)|forex (?:signals?|trading)|(?:₦|ngn\s?)[\d,]+[^.!?\n]{0,40}guaranteed|guaranteed[^.!?\n]{0,30}(?:₦|ngn\s?)[\d,]+)\b/i
      ),
  },
  {
    id: 'threat',
    test: (t) =>
      collect(
        t,
        /\b(?:account (?:will be |has been |is |was )?(?:suspended|blocked|closed|deactivated|restricted|locked|frozen)|(?:will be|been|get) (?:blocked|suspended|deactivated|disconnected|arrested|prosecuted|seized|barred)|legal action|arrest warrant|sim (?:will be )?(?:blocked|barred)|session (?:has |will )?expire[ds]?|(?:prevent|avoid)[^.!?\n]{0,50}(?:locked|blocked|suspended|closed))\b/i
      ),
  },
  {
    id: 'asks_money',
    test: (t) => collect(t, new RegExp(`\\b(?:send|transfer|deposit|pay)\\s+(?:me\\s+|us\\s+)?${MONEY}[\\d,]*`, 'i')),
  },
  {
    id: 'urgency',
    test: (t) =>
      collect(
        t,
        /\b(?:urgent(?:ly)?|immediately|right now|asap|within \d+\s*(?:hours?|hrs?|minutes?|mins?|days?)|last (?:warning|chance)|final (?:notice|warning)|act (?:now|fast)|before midnight|today only|hurry|sharp[- ]?sharp|now now|only \d+ (?:slots?|spots?|places?) left|limited slots?|by \d{1,2}(?::\d{2})?\s?(?:am|pm) today)\b/i
      ),
  },
  {
    id: 'forward_chain',
    test: (t) => collect(t, /\b(?:forward|share|send)\b[^.!?\n]{0,40}\b\d+\s*(?:people|persons|groups|contacts|friends)\b/i),
  },
  {
    id: 'secrecy',
    test: (t) =>
      collect(
        t,
        /\b(?:(?:don'?t|do not) tell (?:anyone|anybody|daddy|mummy|mum|dad|papa|mama|my (?:wife|husband|parents))|keep (?:this|it) (?:a )?(?:secret|confidential)|tell no one|between us)\b/i
      ),
  },
  {
    id: 'emergency_story',
    test: (t) =>
      collect(
        t,
        /\b(?:this is (?:a )?friend'?s (?:line|number|phone)|my phone is (?:spoilt|bad|lost|broken|damaged|stolen|not working)|i (?:lost|changed) my (?:phone|number|sim)|i(?:'ve| have)? (?:had|been in) an? accident|i(?:'ve| have)? been (?:arrested|kidnapped|detained)|before (?:they|the police) release me)\b/i
      ),
  },
  {
    id: 'app_update',
    test: (t) =>
      collect(
        t,
        /(?:\bapp (?:version )?(?:has |is )?(?:expired|outdated)\b|\b(?:install|download) (?:the |our )?(?:new )?(?:update|app|apk)\b|\.apk\b)/i
      ),
  },
  {
    id: 'email_password',
    test: (t) =>
      collect(
        t,
        /\b(?:sign|log)(?: |-)?in\b[^.!?\n]{0,30}\b(?:email|e-mail|gmail|outlook|office ?365) password\b/i
      ),
  },
  {
    id: 'job_bait',
    test: (t) =>
      collect(
        t,
        /\b(?:work from home|no experience (?:needed|required)|earn (?:₦|ngn)?\s?\d[\d,]* (?:daily|weekly|per day|per week)|visa sponsorship|recruitment fee)\b/i
      ),
  },
  {
    id: 'no_verify',
    test: (t) => collect(t, /\b(?:do not|don'?t|please do not|no need to) (?:call|phone|contact|verify|confirm|check)\b[^.!?\n]{0,20}/i),
  },
  {
    id: 'bank_change',
    test: (t) =>
      collect(
        t,
        /\b(?:(?:bank|account) details (?:have |has )?(?:changed|been (?:changed|updated))|(?:new|updated|changed) (?:bank )?account (?:number|details)?|pay (?:into|to) (?:our|my) new account)\b/i
      ),
  },
  {
    id: 'ussd',
    // Call-forwarding codes are caught by `call_forward`; skip them here.
    test: (t) =>
      collect(t, /\*\d{2,4}(?:\*[\w]+)*#/).filter((s) => !/^\*{1,2}(?:21|61|62|67|401)\*/.test(s)),
  },
];

/**
 * @returns {{score:number, level:string, findings:Array<{id:string, weight:number, matches:string[], links?:Array<{host:string, issue:string}>}>}}
 */
export function analyzeMessage(input) {
  const text = typeof input === 'string' ? input.trim() : '';
  if (!text) return { score: 0, level: LEVELS.NONE, findings: [] };

  const findings = [];
  RULES.forEach((rule) => {
    const matches = rule.test(text);
    if (matches.length > 0) {
      findings.push({ id: rule.id, weight: RULE_WEIGHTS[rule.id], matches: matches.slice(0, 3) });
    }
  });

  const links = findLinkIssues(text);
  if (links.length > 0) {
    const unique = [];
    links.forEach((l) => {
      if (!unique.some((u) => u.host === l.host && u.issue === l.issue)) unique.push(l);
    });
    findings.push({
      id: 'link',
      weight: RULE_WEIGHTS.link,
      matches: [...new Set(unique.map((l) => l.host))].slice(0, 3),
      links: unique.slice(0, 6),
    });
  }

  findings.sort((a, b) => b.weight - a.weight);
  const score = Math.min(100, findings.reduce((sum, f) => sum + f.weight, 0));
  let level = LEVELS.NONE;
  if (score >= 60) level = LEVELS.HIGH;
  else if (score >= 30) level = LEVELS.MEDIUM;
  else if (score > 0) level = LEVELS.LOW;
  return { score, level, findings };
}

export const RULE_IDS = [...Object.keys(RULE_WEIGHTS)];
export const LINK_ISSUES = ['shortener', 'ip', 'cheap_tld', 'http', 'lookalike'];
