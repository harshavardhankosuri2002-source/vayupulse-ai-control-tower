import { NdrQueueItem } from '../types/dispatch';

/**
 * Statuses that denote an NDR has been processed, approved for reattempt,
 * alert dispatched, rescheduled, or escalated.
 */
export const RESOLVED_STATUSES: readonly string[] = [
  'REATTEMPT_APPROVED',
  'REATTEMPT_SCHEDULED',
  'CUSTOMER_CONFIRMED',
  'ALERT_DISPATCHED',
  'RESOLVED_WHATSAPP',
  'RESOLVED_DIGIPIN',
  'RECOVERED',
  'RTO_ESCALATED',
  'RTO_REQUESTED',
  'RTO_INITIATED',
  'CLOSED'
];

/**
 * An NDR is considered Active only if it is pending triage
 * (e.g., 'OPEN', 'PENDING_CUSTOMER', 'PENDING_TRIAGE', 'RTO_REVIEW', 'ESCALATED').
 * Once an action is taken (e.g. REATTEMPT_APPROVED, ALERT_DISPATCHED, CUSTOMER_CONFIRMED),
 * it is no longer pending action and decrements the active count.
 */
export const isNdrActive = (item: NdrQueueItem): boolean => {
  const s = item.case_status;
  if (!s) return true;
  if (s.startsWith('RESOLVED')) return false;
  return !RESOLVED_STATUSES.includes(s);
};

export const isNdrProcessed = (item: NdrQueueItem): boolean => {
  return !isNdrActive(item);
};
