// Recorded output of the real Aegis Scam Check engine (backend/app/modules/scamcheck/engine.py)
// on three made-up messages. Scores, titles, evidence and headlines are copied from the engine:
// run it again and paste the result here if its rules change.
export type Check = 'link' | 'threat' | 'rush' | 'ask' | 'sender';
export type Severity = 'high' | 'medium' | 'low';
export type Sample = {
  id: string;
  tab: string;
  from: string;
  message: string;
  verdict: 'likely_scam' | 'no_red_flags';
  score: number;
  headline: string;
  summary: string;
  advice: string;
  signals: { check: Check; severity: Severity; title: string; evidence: string }[];
};

/** Points per warning sign, and the score at which the engine changes its verdict. */
export const POINTS: Record<Severity, number> = { high: 35, medium: 15, low: 7 };
export const SCAM_AT = 60;

export const CHECKS: { id: Check; label: string }[] = [
  { id: 'link', label: 'Where the link really goes' },
  { id: 'threat', label: 'Threats and secrecy' },
  { id: 'rush', label: 'Pressure to hurry' },
  { id: 'ask', label: 'Requests for ID, codes or passwords' },
  { id: 'sender', label: 'Who it claims to be from' },
];

export const samples: Sample[] = [
  {
    id: 'bank',
    tab: 'Bank text',
    from: 'Unknown number',
    message: 'Dear customer, your SBI account will be blocked today. Update your PAN immediately: http://sbi-kyc.top/update',
    verdict: 'likely_scam',
    score: 100,
    headline: 'This looks like a scam',
    summary: 'We found 8 warning signs, 1 of them serious.',
    advice: "Don't click the links, call numbers, or reply to this message.",
    signals: [
      { check: 'link', severity: 'high', title: 'Fake SBI link', evidence: 'http://sbi-kyc.top/update' },
      { check: 'link', severity: 'medium', title: 'Unusual web address ending (.top)', evidence: 'http://sbi-kyc.top/update' },
      { check: 'link', severity: 'medium', title: 'Login link without encryption (http)', evidence: 'http://sbi-kyc.top/update' },
      { check: 'link', severity: 'low', title: 'Link asks you to log in or verify', evidence: 'http://sbi-kyc.top/update' },
      { check: 'threat', severity: 'medium', title: 'Threatens to close or block something', evidence: 'account will be blocked' },
      { check: 'rush', severity: 'medium', title: 'Pressures you to act fast', evidence: 'blocked today' },
      { check: 'ask', severity: 'medium', title: "Asks you to 'update KYC' or ID details", evidence: 'Update your PAN' },
      { check: 'sender', severity: 'low', title: 'Generic greeting', evidence: 'Dear customer' },
    ],
  },
  {
    id: 'police',
    tab: 'Fake officer',
    from: 'Unknown number',
    message: 'This is CBI officer Sharma. A parcel in your name with drugs has been seized by customs. You are under digital arrest. Stay on video call and do not tell anyone.',
    verdict: 'likely_scam',
    score: 65,
    headline: 'This looks like a scam',
    summary: 'We found 3 warning signs, 1 of them serious.',
    advice: "Hang up. Police and courts don't do video-call arrests. In India report it at cybercrime.gov.in or call 1930.",
    signals: [
      { check: 'threat', severity: 'medium', title: 'Threatens you with a penalty', evidence: 'arrest' },
      { check: 'threat', severity: 'medium', title: 'Tells you to keep it secret', evidence: 'do not tell anyone' },
      { check: 'sender', severity: 'high', title: "'Digital arrest' or fake officer", evidence: 'This is CBI officer Sharma. A parcel in your name with drugs has been seized by' },
    ],
  },
  {
    id: 'clinic',
    tab: 'Ordinary text',
    from: 'City Dental',
    message: 'Hi, your dentist appointment is on Tuesday at 4:15 pm. Reply 1 to confirm or call the clinic to change it.',
    verdict: 'no_red_flags',
    score: 0,
    headline: 'No obvious scam signs found',
    summary: 'Nothing in this message matched known scam patterns.',
    advice: 'No tool can be 100% sure. If it asks for money or codes, check with the sender through a number or app you already trust.',
    signals: [],
  },
];
