import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import env from '#start/env'

const AUTH_COOKIE_NAME = env.get('AUTH_COOKIE_NAME') || 'token'

export default class CookieAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const existingAuthorization =
      ctx.request.header('authorization') || ctx.request.header('Authorization')

    // Do not override an Authorization header already provided by the client.
    if (existingAuthorization) {
      return next()
    }

    // FIXED: setAuthCookie() uses response.cookie(), which signs the
    // cookie by default in AdonisJS — the raw Cookie header value is
    // therefore "s:<base64 JSON envelope>.<signature>", NOT the plain
    // access token. Manually reading and decodeURIComponent-ing the
    // raw header (the old getTokenFromCookieHeader helper) only
    // URL-decoded it, it never unsigned it — so the whole signed
    // envelope was being sent as the Bearer token, which
    // accessTokens.verify() could never parse.
    //
    // ctx.request.cookie() is Adonis's own cookie reader — it verifies
    // the signature and returns the unwrapped plain value
    // (e.g. "oat_Mjc.xxxxx"), which is what accessTokens.verify()
    // actually expects. There's no need to touch the raw header at all.
    const token = ctx.request.cookie(AUTH_COOKIE_NAME)

    if (token) {
      ctx.request.request.headers.authorization = `Bearer ${token}`
    }

    return next()
  }
}