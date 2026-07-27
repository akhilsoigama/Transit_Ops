// app/utils/auth_cookie.ts

import env from '#start/env'
import type { HttpContext } from '@adonisjs/core/http'

type SameSite = 'lax' | 'strict' | 'none'

/**
 * Central place for all auth-cookie option logic.
 * Every controller / middleware that touches the auth cookie should
 * go through these helpers so dev and prod behavior never drift apart.
 *
 * Expected env vars (see .env.development / .env.production):
 *   AUTH_COOKIE_NAME
 *   AUTH_COOKIE_SECURE      (boolean)
 *   AUTH_COOKIE_SAME_SITE   ('lax' | 'strict' | 'none')
 *   AUTH_COOKIE_MAX_AGE     (seconds)
 *   AUTH_COOKIE_DOMAIN
 */
export function authCookieOptions() {
  // .env values are always strings — parse them properly instead of
  // passing the raw string through (a non-empty string like "false"
  // is truthy in JS and would force `secure: true` no matter what).
  const secure = env.get('AUTH_COOKIE_SECURE') ?? false
  const domain = env.get('AUTH_COOKIE_DOMAIN')
  const maxAgeRaw = env.get('AUTH_COOKIE_MAX_AGE')

  return {
    httpOnly: true,
    secure,
    sameSite: (env.get('AUTH_COOKIE_SAME_SITE') as SameSite) || 'lax',
    maxAge: maxAgeRaw ? Number(maxAgeRaw) : undefined,
    // Omit domain entirely if not set — an explicit empty string can
    // produce a malformed Set-Cookie header. Leaving it undefined makes
    // it a host-only cookie, which is what you want on localhost.
    domain: domain || undefined,
    path: '/',
  } as const
}

export function authCookieName(): string {
  // Second argument to env.get() is a default value, which also makes
  // the return type `string` instead of `string | undefined`.
  return env.get('AUTH_COOKIE_NAME', 'token')
}

/**
 * Set the auth cookie on the outgoing response.
 */
export function setAuthCookie(response: HttpContext['response'], token: string) {
  response.cookie(authCookieName(), token, authCookieOptions())
}

/**
 * Clear the auth cookie. Must use the SAME domain/path that was used
 * when the cookie was set, or browsers will silently ignore the clear.
 */
export function clearAuthCookie(response: HttpContext['response']) {
  response.clearCookie(authCookieName(), {
    domain: env.get('AUTH_COOKIE_DOMAIN') || undefined,
    path: '/',
  })
}

/**
 * Read the raw token value out of the incoming request's cookie jar.
 */
export function getAuthCookieToken(request: HttpContext['request']): string | undefined {
  return request.cookie(authCookieName())
}
