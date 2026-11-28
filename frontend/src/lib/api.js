export const TOKEN_KEY = 'erp_token';
export const USER_KEY = 'erp_user';
export const UNAUTHORIZED_EVENT = 'auth:unauthorized';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const readToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

/**
 * Small fetch wrapper: attaches the JWT, sends/parses JSON, surfaces API error
 * messages, and reports pagination totals from the X-Total-Count header.
 *
 * @returns {Promise<{ data: any, total: number | null }>}
 */
export async function apiFetch(path, { method = 'GET', body, query, signal } = {}) {
  let url = path;
  if (query) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        params.set(key, value);
      }
    });
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const headers = {};
  const token = readToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal
  });

  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    if (res.status === 401 && token) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError((data && data.message) || `Request failed (${res.status})`, res.status);
  }

  const totalHeader = res.headers.get('X-Total-Count');
  return { data, total: totalHeader !== null ? Number(totalHeader) : null };
}

export const isAbortError = (err) => err && err.name === 'AbortError';
