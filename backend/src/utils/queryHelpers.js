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

/**
 * Build a MongoDB createdAt range filter from optional startDate / endDate strings.
 * Returns { error } if either date is invalid, or { filter } (possibly null if neither provided).
 */
function buildDateRangeFilter(startDate, endDate) {
  const range = {};

  if (startDate !== undefined && startDate !== '') {
    const start = new Date(startDate);
    if (Number.isNaN(start.getTime())) {
      return { error: 'Invalid startDate format' };
    }
    start.setUTCHours(0, 0, 0, 0);
    range.$gte = start;
  }

  if (endDate !== undefined && endDate !== '') {
    const end = new Date(endDate);
    if (Number.isNaN(end.getTime())) {
      return { error: 'Invalid endDate format' };
    }
    end.setUTCHours(23, 59, 59, 999);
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
  buildDateRangeFilter,
};
