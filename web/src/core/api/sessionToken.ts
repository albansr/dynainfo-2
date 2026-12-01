/**
 * Session token for browsers that drop the session cookie inside the Dyna
 * Enterprise iframe (Safari/iPadOS block third-party cookies). The SSO redirect
 * hands it over in the URL fragment; we keep it for this tab and send it as a
 * bearer token. The cookie stays the primary path everywhere else.
 */
const STORAGE_KEY = 'session-token';
const FRAGMENT_PARAM = 'session';

// sessionStorage can throw when the browser blocks site data in an iframe;
// the in-memory copy keeps the current page load working either way.
let memoryToken: string | null = null;

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeToken(token: string | null): void {
  memoryToken = token;
  try {
    if (token) sessionStorage.setItem(STORAGE_KEY, token);
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: keep the in-memory copy only.
  }
}

/** Take the token from the SSO redirect fragment and remove it from the URL. */
export function captureSessionTokenFromUrl(): void {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const token = fragment.get(FRAGMENT_PARAM);
  if (!token) return;

  storeToken(token);
  fragment.delete(FRAGMENT_PARAM);
  const rest = fragment.toString();
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, '', `${pathname}${search}${rest ? `#${rest}` : ''}`);
}

/** Authorization header for API requests, empty when there is no token. */
export function sessionAuthHeaders(): Record<string, string> {
  const token = memoryToken ?? readStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function clearSessionToken(): void {
  storeToken(null);
}
