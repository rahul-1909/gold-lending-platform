/** Plain-language names and progress for the backend's loan statuses. */

const LABELS: Record<string, string> = {
  PENDING: 'Applied',
  VERIFIED: 'Verified',
  GOLD_SUBMITTED: 'Gold submitted',
  EVALUATED: 'Evaluated',
  OFFER_MADE: 'Offer made',
  OFFER_ACCEPTED: 'Accepted',
  ACCEPTED: 'Accepted',
  DISBURSED: 'Paid out',
  REJECTED_FOR_REVIEW: 'Needs correction',
  REJECTED: 'Rejected',
  OFFER_REJECTED: 'Offer declined',
  PAID_FINE: 'Fee paid',
  GOLD_COLLECTED: 'Gold returned',
};

const PAYOUT_STEPS = ['PENDING', 'VERIFIED', 'GOLD_SUBMITTED', 'EVALUATED', 'OFFER_MADE', 'OFFER_ACCEPTED', 'DISBURSED'];
const RETURN_STEPS = ['PENDING', 'VERIFIED', 'GOLD_SUBMITTED', 'EVALUATED', 'OFFER_REJECTED', 'PAID_FINE', 'GOLD_COLLECTED'];

/** The app has both 'Offer Made' and 'OFFER_MADE' spellings in circulation. */
export function statusKey(status: string): string {
  return status.toUpperCase().replace(/ /g, '_');
}

export function statusLabel(status: string): string {
  return LABELS[statusKey(status)] ?? status;
}

export interface LoanStep {
  label: string;
  state: 'done' | 'current' | 'todo';
}

/** Empty for a rejected application: the backend doesn't record where it stopped. */
export function loanSteps(status: string): LoanStep[] {
  let key = statusKey(status);
  if (key === 'ACCEPTED') key = 'OFFER_ACCEPTED';
  if (key === 'REJECTED_FOR_REVIEW') key = 'PENDING';

  const steps = RETURN_STEPS.indexOf(key) > 3 ? RETURN_STEPS : PAYOUT_STEPS;
  const at = steps.indexOf(key);
  if (at < 0) return [];

  const finished = at === steps.length - 1;
  return steps.map((step, i) => ({
    label: LABELS[step],
    state: i < at || finished ? 'done' : i === at ? 'current' : 'todo',
  }));
}
