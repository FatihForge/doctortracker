export const PHONE_PATTERN = '^\\+?[0-9]{10,15}$';

/**
 * Strip letters and invalid symbols from phone input, keeping optional leading '+' and up to 15 digits.
 */
export function sanitizePhoneInput(raw) {
  const value = String(raw || '');
  const hasPlus = value.startsWith('+');
  const digits = value.replace(/\D/g, '').slice(0, 15);
  return hasPlus ? `+${digits}` : digits;
}

export function formatDateInput(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDateBounds() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 6, today.getDate());
  const oneMonthAhead = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());

  return {
    todayStr: formatDateInput(today),
    sixMonthsAgoStr: formatDateInput(sixMonthsAgo),
    oneMonthAheadStr: formatDateInput(oneMonthAhead),
  };
}
