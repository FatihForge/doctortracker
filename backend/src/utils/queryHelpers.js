function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePagination(query) {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

function parseStrictDate(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Build a MongoDB createdAt range filter from optional startDate / endDate strings.
 * Enforces valid calendar dates, max 6 months in the past, and max 1 month ahead.
 */
function buildDateRangeFilter(startDate, endDate) {
  const range = {};
  const now = new Date();
  const minDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 6, now.getUTCDate()));
  const maxDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(), 23, 59, 59, 999));

  if (startDate !== undefined && startDate !== '') {
    const start = parseStrictDate(startDate);
    if (!start) {
      return { error: 'Invalid startDate format (expected YYYY-MM-DD)' };
    }
    if (start < minDate) {
      return { error: 'startDate cannot be more than 6 months in the past' };
    }
    if (start > maxDate) {
      return { error: 'startDate cannot be more than 1 month in the future' };
    }
    range.$gte = start;
  }

  if (endDate !== undefined && endDate !== '') {
    const end = parseStrictDate(endDate);
    if (!end) {
      return { error: 'Invalid endDate format (expected YYYY-MM-DD)' };
    }
    end.setUTCHours(23, 59, 59, 999);
    if (end < minDate) {
      return { error: 'endDate cannot be more than 6 months in the past' };
    }
    if (end > maxDate) {
      return { error: 'endDate cannot be more than 1 month in the future' };
    }
    range.$lte = end;
  }

  if (range.$gte && range.$lte && range.$gte > range.$lte) {
    return { error: 'startDate cannot be after endDate' };
  }

  return { filter: Object.keys(range).length > 0 ? range : null };
}

module.exports = {
  escapeRegex,
  parsePagination,
  parseStrictDate,
  buildDateRangeFilter,
};
