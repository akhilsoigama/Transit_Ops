// app/trpc/trpc.ts
import { initTRPC, TRPCError } from '@trpc/server'
import type { HttpContext } from '@adonisjs/core/http'
import { PermissionKeys } from '#database/constant/permission'

export function createContext({ ctx }: { ctx: HttpContext }) {
  return {
    auth: ctx.auth,
    request: ctx.request,
    response: ctx.response,
    containerResolver: ctx.containerResolver,
  }
}

export type Context = Awaited<ReturnType<typeof createContext>>

const t = initTRPC.context<Context>().create()

export const router = t.router
export const publicProcedure = t.procedure

// ✅ Authentication Middleware
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  const user = await ctx.auth.authenticate()

  if (!user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }

  return next({
    ctx: {
      ...ctx,
      user,
    },
  })
})

// ✅ NEW: Permission Middleware
export const permissionMiddleware = (requiredPermissions: PermissionKeys[]) => {
  return t.middleware(async ({ ctx, next }) => {
    // Get user from context
    let user = ctx.auth.user || (ctx.request as any).user || (ctx as any).user
    
    if (!user) {
      try {
        user = await ctx.auth.authenticate()
      } catch {
        throw new TRPCError({ 
          code: 'UNAUTHORIZED', 
          message: 'Authentication required' 
        })
      }
    }

    // Super admin bypass
    const userType = (user as any)?.userType || (user as any)?.role
    if (userType && ['super_admin', 'admin', 'system_admin'].includes(userType)) {
      return next({
        ctx: {
          ...ctx,
          user,
        },
      })
    }

    // Check permissions
    const userPermissions = (user as any)?.permissions || []
    const hasAllPermissions = requiredPermissions.every(permission => 
      userPermissions.includes(permission)
    )

    if (!hasAllPermissions) {
      throw new TRPCError({ 
        code: 'FORBIDDEN', 
        message: `Missing required permissions: ${requiredPermissions.join(', ')}` 
      })
    }

    return next({
      ctx: {
        ...ctx,
        user,
      },
    })
  })
}

// ✅ NEW: Permission Procedure (Auth + Permission)
export const permissionProcedure = (permissions: PermissionKeys[]) => {
  return t.procedure.use(async ({ ctx, next }) => {
    // Authenticate first
    const user = await ctx.auth.authenticate()
    if (!user) {
      throw new TRPCError({ code: 'UNAUTHORIZED' })
    }

    // Check super admin
    const userType = (user as any)?.userType || (user as any)?.role
    if (userType && ['super_admin', 'admin', 'system_admin'].includes(userType)) {
      return next({
        ctx: {
          ...ctx,
          user,
        },
      })
    }

    // Check permissions
    const userPermissions = (user as any)?.permissions || []
    const hasAllPermissions = permissions.every(p => userPermissions.includes(p))

    if (!hasAllPermissions) {
      throw new TRPCError({ 
        code: 'FORBIDDEN', 
        message: 'Insufficient permissions' 
      })
    }

    return next({
      ctx: {
        ...ctx,
        user,
      },
    })
  })
}