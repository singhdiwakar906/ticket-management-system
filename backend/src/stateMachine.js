export const TicketStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED',
};

export const ALLOWED_TRANSITIONS = {
  [TicketStatus.OPEN]: [TicketStatus.IN_PROGRESS, TicketStatus.CANCELLED],
  [TicketStatus.IN_PROGRESS]: [TicketStatus.RESOLVED, TicketStatus.CANCELLED],
  [TicketStatus.RESOLVED]: [TicketStatus.CLOSED],
  [TicketStatus.CLOSED]: [],
  [TicketStatus.CANCELLED]: [],
};

/**
 * Checks if a transition between two ticket statuses is valid.
 * Same-status transitions are considered valid (no-op).
 * @param {string} from - The starting status.
 * @param {string} to - The target status.
 * @returns {boolean} True if valid, false otherwise.
 */
export function isValidTransition(from, to) {
  const normalizedFrom = from?.toUpperCase();
  const normalizedTo = to?.toUpperCase();

  // Validate status strings exist
  if (!TicketStatus[normalizedFrom] || !TicketStatus[normalizedTo]) {
    return false;
  }

  // Same status transition is allowed (no-op)
  if (normalizedFrom === normalizedTo) {
    return true;
  }

  const allowed = ALLOWED_TRANSITIONS[normalizedFrom];
  return allowed ? allowed.includes(normalizedTo) : false;
}
