const TOKEN_KEY = 'circle_token';

export const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (value) => localStorage.setItem(TOKEN_KEY, value),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Single fetch wrapper: JSON, auth header and readable errors. */
export async function api(path, { method = 'GET', body } = {}) {
  const isUpload = body instanceof FormData; // the browser sets its own header
  const res = await fetch(`/api/${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(!isUpload && { 'Content-Type': 'application/json' }),
      ...(token.get() && { Authorization: `Bearer ${token.get()}` }),
    },
    body: isUpload ? body : body && JSON.stringify(body),
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || 'Something went wrong. Try again.');
    error.status = res.status;
    throw error;
  }
  return data;
}
