/** Wraps an async route handler so rejected promises reach the error middleware. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Creates an Error carrying an HTTP status code. */
const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

/**
 * Parses ?page & ?limit query params into safe, bounded values.
 * Lists are always paginated so response size and query cost stay flat as data grows.
 */
const parsePagination = (query, { defaultLimit = DEFAULT_LIMIT, maxLimit = MAX_LIMIT } = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
};

/** Sends a list plus pagination metadata in headers, keeping the body a plain array. */
const sendPage = (res, items, { total, page, limit }) => {
  res.set('X-Total-Count', String(total));
  res.set('X-Page', String(page));
  res.set('X-Limit', String(limit));
  res.json(items);
};

/** Escapes user input before it is used inside a RegExp (prevents ReDoS / regex injection). */
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { asyncHandler, httpError, parsePagination, sendPage, escapeRegex };
