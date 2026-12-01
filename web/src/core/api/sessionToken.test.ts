import { describe, it, expect, beforeEach } from 'vitest';
import { captureSessionTokenFromUrl, clearSessionToken, sessionAuthHeaders } from './sessionToken';

describe('sessionToken', () => {
  beforeEach(() => {
    clearSessionToken();
    window.history.replaceState(null, '', '/');
  });

  it('sends no Authorization header without a token (cookie-only path)', () => {
    expect(sessionAuthHeaders()).toEqual({});
  });

  it('takes the token from the SSO redirect fragment and strips it from the URL', () => {
    window.history.replaceState(null, '', '/dashboard?tab=1#session=abc123');

    captureSessionTokenFromUrl();

    expect(sessionAuthHeaders()).toEqual({ Authorization: 'Bearer abc123' });
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/dashboard?tab=1');
    expect(sessionStorage.getItem('session-token')).toBe('abc123');
  });

  it('keeps other fragment params', () => {
    window.history.replaceState(null, '', '/dashboard#session=abc123&x=1');

    captureSessionTokenFromUrl();

    expect(window.location.hash).toBe('#x=1');
  });

  it('leaves the URL alone when there is no token', () => {
    window.history.replaceState(null, '', '/dashboard#x=1');

    captureSessionTokenFromUrl();

    expect(window.location.hash).toBe('#x=1');
    expect(sessionAuthHeaders()).toEqual({});
  });

  it('forgets the token on clear', () => {
    window.history.replaceState(null, '', '/dashboard#session=abc123');
    captureSessionTokenFromUrl();

    clearSessionToken();

    expect(sessionAuthHeaders()).toEqual({});
    expect(sessionStorage.getItem('session-token')).toBeNull();
  });
});
