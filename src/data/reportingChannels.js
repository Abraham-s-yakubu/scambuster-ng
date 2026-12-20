// Official reporting channels shown in the "I've been scammed" guide.
// Every entry was checked against the organisation's own site or a document
// it published. Re-check them from time to time (see README) and update
// `VERIFIED_ON` when you do. Never add a number or address here that you
// have not confirmed on the organisation's official site.

export const VERIFIED_ON = '2026-12-20';

export const REPORTING_CHANNELS = [
  {
    id: 'bank',
    // No phone numbers on purpose: users must use the number on their card or
    // the bank's own app/website, not one copied from somewhere else.
    action: null,
  },
  {
    id: 'cbn',
    action: { type: 'email', value: 'cpd@cbn.gov.ng', href: 'mailto:cpd@cbn.gov.ng' },
    source: 'https://www.cbn.gov.ng/FinInc/FinLit/How_Lodge_Complaints.pdf',
  },
  {
    id: 'npf',
    action: {
      type: 'link',
      value: 'nccc.npf.gov.ng/ereport',
      href: 'https://nccc.npf.gov.ng/ereport/signin',
    },
    source: 'https://nccc.npf.gov.ng/news/npf-launches-enhanced-platform',
  },
  {
    id: 'efcc',
    action: {
      type: 'link',
      value: 'efcc.gov.ng (Eagle Eye)',
      href: 'https://www.efcc.gov.ng/records/eagle-eye-app',
    },
    source: 'https://www.efcc.gov.ng/records/eagle-eye-app',
  },
  {
    id: 'ncc',
    action: { type: 'phone', value: '622', href: 'tel:622' },
    source: 'https://www.ncc.gov.ng/media-center/public-notices/unauthorised-use-telecom-subscribers-phone-numbers-and-other-personal',
  },
];
