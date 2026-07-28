// app/controllers/users_controller.ts

import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import vine from '@vinejs/vine'
import { DateTime } from 'luxon'
import { Secret } from '@adonisjs/core/helpers'

import User from '#models/user'
import Driver from '#models/driver'
import FinancialAnalyst from '#models/financial_analist'
import SafetyOfficer from '#models/safty_officer'
import FleetManager from '#models/fleet_manager'
import Role from '#models/role'
import { messages } from '#database/constant/message'
import UserTransformer from '#transformers/user_transformer'
import { setAuthCookie, clearAuthCookie, getAuthCookieToken } from '../../config/auth_cookies.ts'

// ============================================================================
// Validators
// ============================================================================

const listValidator = vine.compile(
  vine.object({
    page: vine.number().min(1).optional(),
    perPage: vine.number().min(1).max(100).optional(),
    search: vine.string().trim().optional(),
    userType: vine
      .enum(['financial_analyst', 'fleet_manager', 'driver', 'safety_officer'])
      .optional(),
    isActive: vine.boolean().optional(),
  })
)

const createUserValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).maxLength(100),
    email: vine.string().trim().email(),
    mobile: vine.string().trim().minLength(10).maxLength(15),
    password: vine.string().minLength(6).maxLength(180),
    userType: vine.enum(['financial_analyst', 'fleet_manager', 'driver', 'safety_officer']),

    // Driver specific fields
    driverLicenseNumber: vine.string().trim().minLength(4).maxLength(50).optional(),
    driverLicenseExpiryDate: vine.string().trim().optional(),

    // Common profile fields
    address: vine.string().trim().maxLength(255).optional(),
    city: vine.string().trim().maxLength(100).optional(),
    state: vine.string().trim().maxLength(100).optional(),
    country: vine.string().trim().maxLength(100).optional(),

    roleId: vine.number().optional(),
    isActive: vine.boolean().optional(),
  })
)

const updateUserValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).maxLength(100).optional(),
    mobile: vine.string().trim().minLength(10).maxLength(15).optional(),
    isActive: vine.boolean().optional(),
    roleId: vine.number().optional(),

    // Driver specific
    driverLicenseNumber: vine.string().trim().minLength(4).maxLength(50).optional(),
    driverLicenseExpiryDate: vine.string().trim().optional(),

    // Common profile
    address: vine.string().trim().maxLength(255).optional(),
    city: vine.string().trim().maxLength(100).optional(),
    state: vine.string().trim().maxLength(100).optional(),
    country: vine.string().trim().maxLength(100).optional(),
  })
)

const changePasswordValidator = vine.compile(
  vine.object({
    currentPassword: vine.string().minLength(6),
    newPassword: vine.string().minLength(6).maxLength(180),
  })
)

const assignRoleValidator = vine.compile(
  vine.object({
    roleId: vine.number().positive(),
  })
)

const bulkActionValidator = vine.compile(
  vine.object({
    userIds: vine.array(vine.number().positive()),
    action: vine.enum(['activate', 'deactivate', 'delete', 'assign_role']),
    roleId: vine.number().positive().optional(),
  })
)

const loginValidator = vine.compile(
  vine.object({
    email: vine.string().trim().email(),
    password: vine.string().minLength(1),
  })
)

// ============================================================================
// Types
// ============================================================================

type UserType = 'financial_analyst' | 'fleet_manager' | 'driver' | 'safety_officer'

// ============================================================================
// Helpers
// ============================================================================

function buildUserResponse(user: User) {
  const base = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    mobile: user.mobile,
    userType: user.userType,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }

  // Add role information
  let roles: any[] = []
  let permissions: string[] = []

  if (user.$preloaded?.userRoles) {
    roles = user.userRoles.map((role) => ({
      id: role.id,
      name: role.roleName,
      key: role.roleKey,
    }))
    permissions = user.userRoles.flatMap((role) =>
      role.permissions ? role.permissions.map((p) => p.permissionKey) : []
    )
  }

  // Add profile data based on user type
  let profile = null

  if (user.userType === 'driver' && user.$preloaded?.driver) {
    profile = {
      id: user.driver.id,
      name: user.driver.driverName,
      email: user.driver.driverEmail,
      phone: user.driver.driverPhone,
      licenseNumber: user.driver.driverLicenseNumber,
      licenseExpiryDate: user.driver.driverLicenseExpiryDate,
      address: user.driver.driverAddress,
      city: user.driver.driverCity,
      state: user.driver.driverState,
      country: user.driver.driverCountry,
      role: user.driver.driverRole,
    }
  } else if (user.userType === 'financial_analyst' && user.$preloaded?.financialAnalyst) {
    profile = {
      id: user.financialAnalyst.id,
      name: user.financialAnalyst.financialAnalistName,
      email: user.financialAnalyst.financialAnalistEmail,
      phone: user.financialAnalyst.financialAnalistPhone,
      address: user.financialAnalyst.financialAnalistAddress,
      city: user.financialAnalyst.financialAnalistCity,
      state: user.financialAnalyst.financialAnalistState,
      country: user.financialAnalyst.financialAnalistCountry,
      role: user.financialAnalyst.financialAnalistRole,
      isActive: user.financialAnalyst.isActive,
    }
  } else if (user.userType === 'safety_officer' && user.$preloaded?.safetyOfficer) {
    profile = {
      id: user.safetyOfficer.id,
      name: user.safetyOfficer.safetyOfficerName,
      email: user.safetyOfficer.safetyOfficerEmail,
      phone: user.safetyOfficer.safetyOfficerPhone,
      address: user.safetyOfficer.safetyOfficerAddress,
      city: user.safetyOfficer.safetyOfficerCity,
      state: user.safetyOfficer.safetyOfficerState,
      country: user.safetyOfficer.safetyOfficerCountry,
      role: user.safetyOfficer.safetyOfficerRole,
      isActive: user.safetyOfficer.isActive,
    }
  } else if (user.userType === 'fleet_manager' && user.$preloaded?.fleetManager) {
    profile = {
      id: user.fleetManager.id,
      name: user.fleetManager.fullName,
      email: user.fleetManager.email,
      phone: user.fleetManager.phoneNumber,
      address: user.fleetManager.address,
      city: user.fleetManager.city,
      state: user.fleetManager.state,
      country: user.fleetManager.country,
      role: user.fleetManager.role,
    }
  }

  return {
    ...base,
    roles,
    permissions: [...new Set(permissions)],
    profile,
  }
}

function preloadRelations(query: any, userType?: UserType) {
  query.preload('userRoles', (roleQuery: any) => {
    roleQuery.preload('permissions')
  })

  if (!userType || userType === 'driver') {
    query.preload('driver')
  }
  if (!userType || userType === 'financial_analyst') {
    query.preload('financialAnalyst')
  }
  if (!userType || userType === 'safety_officer') {
    query.preload('safetyOfficer')
  }
  if (!userType || userType === 'fleet_manager') {
    query.preload('fleetManager')
  }

  return query
}

// ============================================================================
// Controller
// ============================================================================

export default class UsersController {
  /**
   * POST /api/v1/users/login
   * Verify credentials, issue an access token, set it as an httpOnly cookie.
   */
  async login({ request, response }: HttpContext) {
    try {
      const { email, password } = await request.validateUsing(loginValidator)

      let user: User
      try {
        user = await User.verifyCredentials(email, password)
      } catch {
        return response.unauthorized({
          success: false,
          message: 'Invalid email or password',
        })
      }

      if (!user.isActive) {
        return response.forbidden({
          success: false,
          message: 'This account has been deactivated',
        })
      }

      // Token sirf httpOnly cookie mein — JSON response mein kabhi nahi (except in development mode)
      const token = await User.accessTokens.create(user)
      const tokenValue = token.value!.release()
      setAuthCookie(response, tokenValue)

      await user.load('userRoles', (query) => {
        query.preload('permissions')
      })

      const isDev = process.env.NODE_ENV !== 'production'
      const responseData = buildUserResponse(user)

      return response.ok({
        success: true,
        message: messages.login_success || 'Logged in successfully',
        data: responseData,
        ...(isDev ? { token: tokenValue } : {}),
      })
    } catch (error: unknown) {
      console.error('❌ Error in login:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to login',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * POST /api/v1/users/logout
   * Revoke the current access token (if resolvable) and clear the cookie.
   */
  async logout({ request, response }: HttpContext) {
    try {
      const rawToken = getAuthCookieToken(request)

      if (rawToken) {
        try {
          const accessToken = await User.accessTokens.verify(new Secret(rawToken))
          if (accessToken) {
            // tokenableId is the id of the user the token belongs to
            await User.accessTokens.delete(
              { id: accessToken.tokenableId } as User,
              accessToken.identifier
            )
          }
        } catch {
          // Token was already invalid/expired — nothing to revoke,
          // still fall through and clear the cookie below.
        }
      }

      clearAuthCookie(response)

      return response.ok({
        success: true,
        message: messages.logout_success || 'Logged out successfully',
      })
    } catch (error: unknown) {
      console.error('❌ Error in logout:', error)
      return response.internalServerError({
        success: false,
        message: 'Failed to logout',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * GET /api/v1/users
   * Paginated list of users with filters
   */
  async index({ request, response }: HttpContext) {
    try {
      const rawQuery = request.qs()
      const input = await listValidator.validate({
        page: rawQuery.page ? Number(rawQuery.page) : undefined,
        perPage: rawQuery.perPage ? Number(rawQuery.perPage) : undefined,
        search: rawQuery.search,
        userType: rawQuery.userType,
        isActive: rawQuery.isActive !== undefined ? Boolean(rawQuery.isActive) : undefined,
      })

      const page = input.page ?? 1
      const perPage = input.perPage ?? 20

      const query = User.query()
        .preload('userRoles', (query) => {
          query.preload('permissions')
        })
        .preload('driver')
        .preload('financialAnalyst')
        .preload('safetyOfficer')
        .preload('fleetManager')

      // Apply filters
      if (input.search) {
        query.where((b) => {
          b.whereILike('full_name', `%${input.search}%`)
            .orWhereILike('email', `%${input.search}%`)
            .orWhereILike('mobile', `%${input.search}%`)
        })
      }

      if (input.userType) {
        query.where('user_type', input.userType)
      }

      if (input.isActive !== undefined) {
        query.where('is_active', input.isActive)
      }

      // Preload relationships
      preloadRelations(query, input.userType as UserType)

      const result = await query.orderBy('id', 'desc').paginate(page, perPage)

      return response.ok({
        success: true,
        meta: {
          total: result.total,
          perPage: result.perPage,
          currentPage: result.currentPage,
          lastPage: result.lastPage,
          from: (result.currentPage - 1) * result.perPage + 1,
          to: Math.min(result.currentPage * result.perPage, result.total),
        },
        data: result.all().map(buildUserResponse),
      })
    } catch (error: unknown) {
      console.error('❌ Error in users index:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to fetch users',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * GET /api/v1/users/:id
   * Get single user with profile
   */
  async show({ params, response }: HttpContext) {
    try {
      const id = Number(params.id)
      if (!Number.isInteger(id) || id < 1) {
        return response.badRequest({
          success: false,
          message: 'Invalid user id',
        })
      }

      const user = await User.query()
        .where('id', id)
        .preload('userRoles', (query) => {
          query.preload('permissions')
        })
        .preload('driver')
        .preload('financialAnalyst')
        .preload('safetyOfficer')
        .preload('fleetManager')
        .first()

      if (!user) {
        return response.notFound({
          success: false,
          message: messages.common_messages_record_not_found || 'User not found',
        })
      }

      const transformed = new UserTransformer(user).toObject()

      return response.ok({
        success: true,
        data: transformed,
      })
    } catch (error: unknown) {
      console.error('❌ Error in users show:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to fetch user',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  async me({ auth, response }: HttpContext) {
    try {
      const authUser = auth.user
      if (!authUser) {
        return response.unauthorized({
          success: false,
          message: messages.user_not_authenticated || 'Not authenticated',
        })
      }

      const query = User.query()
        .where('id', authUser.id)
        .preload('userRoles', (roleQuery) => {
          roleQuery.preload('permissions')
        })

      const user = await preloadRelations(query).first()

      if (!user) {
        return response.notFound({
          success: false,
          message: messages.user_not_found || 'User not found',
        })
      }

      return response.ok({
        success: true,
        data: buildUserResponse(user),
      })
    } catch (error: unknown) {
      console.error('❌ Error in users me:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to fetch current user',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }


  /**
   * POST /api/v1/users
   * Create a new user with profile
   */
  async store({ request, response }: HttpContext) {
    try {
      const data = await request.validateUsing(createUserValidator)

      // Check if email already exists
      const existing = await User.findBy('email', data.email)
      if (existing) {
        return response.conflict({
          success: false,
          message: 'A user with this email already exists',
        })
      }

      // Validate driver-specific fields
      if (data.userType === 'driver') {
        if (!data.driverLicenseNumber || !data.driverLicenseExpiryDate) {
          return response.unprocessableEntity({
            success: false,
            message: 'Driver license number and expiry date are required for driver accounts',
          })
        }
      }

      // DO NOT hash password here - models will hash automatically via @beforeSave

      const result = await db.transaction(async (trx) => {
        let profileId: number
        const userType = data.userType as UserType

        // 1. Create role-specific profile
        if (userType === 'driver') {
          const driver = await Driver.create(
            {
              driverName: data.fullName,
              driverEmail: data.email,
              driverPhone: data.mobile,
              driverPassword: data.password, // Will be hashed by model
              driverLicenseNumber: data.driverLicenseNumber!,
              driverLicenseExpiryDate: data.driverLicenseExpiryDate!,
              driverAddress: data.address || '',
              driverCity: data.city || '',
              driverState: data.state || '',
              driverCountry: data.country || '',
              driverRole: 'driver',
            },
            { client: trx }
          )
          profileId = driver.id
        } else if (userType === 'financial_analyst') {
          const analyst = await FinancialAnalyst.create(
            {
              financialAnalistName: data.fullName,
              financialAnalistEmail: data.email,
              financialAnalistPhone: data.mobile,
              financialAnalistPassword: data.password, // Will be hashed by model
              financialAnalistAddress: data.address || '',
              financialAnalistCity: data.city || '',
              financialAnalistState: data.state || '',
              financialAnalistCountry: data.country || '',
              financialAnalistRole: 'financial_analyst',
              isActive: data.isActive ?? true,
            },
            { client: trx }
          )
          profileId = analyst.id
        } else if (userType === 'safety_officer') {
          const officer = await SafetyOfficer.create(
            {
              safetyOfficerName: data.fullName,
              safetyOfficerEmail: data.email,
              safetyOfficerPhone: data.mobile,
              safetyOfficerPassword: data.password, // Will be hashed by model
              safetyOfficerAddress: data.address || '',
              safetyOfficerCity: data.city || '',
              safetyOfficerState: data.state || '',
              safetyOfficerCountry: data.country || '',
              safetyOfficerRole: 'safety_officer',
              isActive: data.isActive ?? true,
            },
            { client: trx }
          )
          profileId = officer.id
        } else {
          // fleet_manager
          const manager = await FleetManager.create(
            {
              fullName: data.fullName,
              email: data.email,
              phoneNumber: data.mobile,
              password: data.password, // Will be hashed by model
              address: data.address || '',
              city: data.city || '',
              state: data.state || '',
              country: data.country || '',
              role: 'fleet_manager',
            },
            { client: trx }
          )
          profileId = manager.id
        }

        // 2. Create User record linking to profile
        const user = await User.create(
          {
            fullName: data.fullName,
            email: data.email,
            mobile: data.mobile,
            password: data.password, // Will be hashed by model
            userType: userType,
            isActive: data.isActive ?? true,
            driverId: userType === 'driver' ? profileId : null,
            financialAnalystId: userType === 'financial_analyst' ? profileId : null,
            safetyOfficerId: userType === 'safety_officer' ? profileId : null,
            fleetManagerId: userType === 'fleet_manager' ? profileId : null,
          },
          { client: trx }
        )

        // 3. Assign role if provided
        if (data.roleId) {
          const role = await Role.find(data.roleId, { client: trx })
          if (role) {
            await user.related('userRoles').attach([role.id], trx)
          }
        }

        return user
      })

      // Reload with relationships
      const user = await preloadRelations(User.query().where('id', result.id)).firstOrFail()

      return response.created({
        success: true,
        message: messages.user_create_success || 'User created successfully',
        data: buildUserResponse(user),
      })
    } catch (error: unknown) {
      console.error('❌ Error in users store:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to create user',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * PATCH /api/v1/users/:id
   * Update user details
   */
  async update({ params, request, response }: HttpContext) {
    try {
      const id = Number(params.id)
      if (!Number.isInteger(id) || id < 1) {
        return response.badRequest({
          success: false,
          message: 'Invalid user id',
        })
      }

      const data = await request.validateUsing(updateUserValidator)

      const user = await User.find(id)
      if (!user) {
        return response.notFound({
          success: false,
          message: messages.common_messages_record_not_found || 'User not found',
        })
      }

      const userType = user.userType as UserType

      await db.transaction(async (trx) => {
        // Update User
        user.useTransaction(trx)
        if (data.fullName !== undefined) user.fullName = data.fullName
        if (data.mobile !== undefined) user.mobile = data.mobile
        if (data.isActive !== undefined) user.isActive = data.isActive
        await user.save()

        // Update profile
        if (userType === 'driver' && user.driverId) {
          const driver = await Driver.find(user.driverId, { client: trx })
          if (driver) {
            if (data.fullName !== undefined) driver.driverName = data.fullName
            if (data.mobile !== undefined) driver.driverPhone = data.mobile
            if (data.driverLicenseNumber !== undefined)
              driver.driverLicenseNumber = data.driverLicenseNumber
            if (data.driverLicenseExpiryDate !== undefined)
              driver.driverLicenseExpiryDate = data.driverLicenseExpiryDate
            if (data.address !== undefined) driver.driverAddress = data.address
            if (data.city !== undefined) driver.driverCity = data.city
            if (data.state !== undefined) driver.driverState = data.state
            if (data.country !== undefined) driver.driverCountry = data.country
            await driver.save()
          }
        } else if (userType === 'financial_analyst' && user.financialAnalystId) {
          const analyst = await FinancialAnalyst.find(user.financialAnalystId, { client: trx })
          if (analyst) {
            if (data.fullName !== undefined) analyst.financialAnalistName = data.fullName
            if (data.mobile !== undefined) analyst.financialAnalistPhone = data.mobile
            if (data.address !== undefined) analyst.financialAnalistAddress = data.address
            if (data.city !== undefined) analyst.financialAnalistCity = data.city
            if (data.state !== undefined) analyst.financialAnalistState = data.state
            if (data.country !== undefined) analyst.financialAnalistCountry = data.country
            await analyst.save()
          }
        } else if (userType === 'safety_officer' && user.safetyOfficerId) {
          const officer = await SafetyOfficer.find(user.safetyOfficerId, { client: trx })
          if (officer) {
            if (data.fullName !== undefined) officer.safetyOfficerName = data.fullName
            if (data.mobile !== undefined) officer.safetyOfficerPhone = data.mobile
            if (data.address !== undefined) officer.safetyOfficerAddress = data.address
            if (data.city !== undefined) officer.safetyOfficerCity = data.city
            if (data.state !== undefined) officer.safetyOfficerState = data.state
            if (data.country !== undefined) officer.safetyOfficerCountry = data.country
            await officer.save()
          }
        } else if (userType === 'fleet_manager' && user.fleetManagerId) {
          const manager = await FleetManager.find(user.fleetManagerId, { client: trx })
          if (manager) {
            if (data.fullName !== undefined) manager.fullName = data.fullName
            if (data.mobile !== undefined) manager.phoneNumber = data.mobile
            if (data.address !== undefined) manager.address = data.address
            if (data.city !== undefined) manager.city = data.city
            if (data.state !== undefined) manager.state = data.state
            if (data.country !== undefined) manager.country = data.country
            await manager.save()
          }
        }

        // Update role if provided
        if (data.roleId) {
          const role = await Role.find(data.roleId, { client: trx })
          if (role) {
            await user.related('userRoles').sync([role.id], false, trx)
          }
        }
      })

      // Reload with relationships
      const updated = await preloadRelations(User.query().where('id', id)).firstOrFail()

      return response.ok({
        success: true,
        message: messages.user_update_success || 'User updated successfully',
        data: buildUserResponse(updated),
      })
    } catch (error: unknown) {
      console.error('❌ Error in users update:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to update user',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * DELETE /api/v1/users/:id
   * Soft delete user
   */
  async destroy({ params, response }: HttpContext) {
    try {
      const id = Number(params.id)
      if (!Number.isInteger(id) || id < 1) {
        return response.badRequest({
          success: false,
          message: 'Invalid user id',
        })
      }

      const user = await User.find(id)
      if (!user) {
        return response.notFound({
          success: false,
          message: messages.common_messages_record_not_found || 'User not found',
        })
      }

      const now = DateTime.now()
      const userType = user.userType as UserType

      await db.transaction(async (trx) => {
        user.useTransaction(trx)
        user.isActive = false
        await user.save()

        // Soft delete profile
        if (userType === 'driver' && user.driverId) {
          await Driver.query({ client: trx }).where('id', user.driverId).update({ deletedAt: now })
        } else if (userType === 'financial_analyst' && user.financialAnalystId) {
          await FinancialAnalyst.query({ client: trx })
            .where('id', user.financialAnalystId)
            .update({ deletedAt: now })
        } else if (userType === 'safety_officer' && user.safetyOfficerId) {
          await SafetyOfficer.query({ client: trx })
            .where('id', user.safetyOfficerId)
            .update({ deletedAt: now })
        } else if (userType === 'fleet_manager' && user.fleetManagerId) {
          await FleetManager.query({ client: trx })
            .where('id', user.fleetManagerId)
            .update({ deletedAt: now })
        }
      })

      return response.ok({
        success: true,
        message: messages.user_delete_success || 'User deleted successfully',
      })
    } catch (error: unknown) {
      console.error('❌ Error in users destroy:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to delete user',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * PATCH /api/v1/users/:id/password
   * Change user password
   */
  async changePassword({ params, request, response }: HttpContext) {
    try {
      const id = Number(params.id)
      if (!Number.isInteger(id) || id < 1) {
        return response.badRequest({
          success: false,
          message: 'Invalid user id',
        })
      }

      const { currentPassword, newPassword } = await request.validateUsing(changePasswordValidator)

      const user = await User.find(id)
      if (!user) {
        return response.notFound({
          success: false,
          message: messages.common_messages_record_not_found || 'User not found',
        })
      }

      // Verify current password
      const isValid = await user.verifyPassword(currentPassword)
      if (!isValid) {
        return response.forbidden({
          success: false,
          message: 'Current password is incorrect',
        })
      }

      // DO NOT hash here - models will hash via @beforeSave
      await db.transaction(async (trx) => {
        user.useTransaction(trx)
        user.password = newPassword
        await user.save()

        const userType = user.userType as UserType

        // Sync password to profile
        if (userType === 'driver' && user.driverId) {
          const driver = await Driver.find(user.driverId, { client: trx })
          if (driver) {
            driver.driverPassword = newPassword
            await driver.save()
          }
        } else if (userType === 'financial_analyst' && user.financialAnalystId) {
          const analyst = await FinancialAnalyst.find(user.financialAnalystId, { client: trx })
          if (analyst) {
            analyst.financialAnalistPassword = newPassword
            await analyst.save()
          }
        } else if (userType === 'safety_officer' && user.safetyOfficerId) {
          const officer = await SafetyOfficer.find(user.safetyOfficerId, { client: trx })
          if (officer) {
            officer.safetyOfficerPassword = newPassword
            await officer.save()
          }
        } else if (userType === 'fleet_manager' && user.fleetManagerId) {
          const manager = await FleetManager.find(user.fleetManagerId, { client: trx })
          if (manager) {
            manager.password = newPassword
            await manager.save()
          }
        }
      })

      return response.ok({
        success: true,
        message: 'Password updated successfully',
      })
    } catch (error: unknown) {
      console.error('❌ Error in changePassword:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to change password',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * PATCH /api/v1/users/:id/activate
   * Activate/deactivate user
   */
  async setActive({ params, request, response }: HttpContext) {
    try {
      const id = Number(params.id)
      if (!Number.isInteger(id) || id < 1) {
        return response.badRequest({
          success: false,
          message: 'Invalid user id',
        })
      }

      const { isActive } = await request.validateUsing(
        vine.compile(vine.object({ isActive: vine.boolean() }))
      )

      const user = await User.find(id)
      if (!user) {
        return response.notFound({
          success: false,
          message: messages.common_messages_record_not_found || 'User not found',
        })
      }

      await db.transaction(async (trx) => {
        user.useTransaction(trx)
        user.isActive = isActive
        await user.save()

        const userType = user.userType as UserType

        // Sync isActive to profile (only for models that have isActive)
        if (userType === 'financial_analyst' && user.financialAnalystId) {
          await FinancialAnalyst.query({ client: trx })
            .where('id', user.financialAnalystId)
            .update({ isActive })
        } else if (userType === 'safety_officer' && user.safetyOfficerId) {
          await SafetyOfficer.query({ client: trx })
            .where('id', user.safetyOfficerId)
            .update({ isActive })
        }
      })

      return response.ok({
        success: true,
        message: isActive ? 'User activated successfully' : 'User deactivated successfully',
      })
    } catch (error: unknown) {
      console.error('❌ Error in setActive:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to update user status',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * POST /api/v1/users/:id/roles
   * Assign role to user
   */
  async assignRole({ params, request, response }: HttpContext) {
    try {
      const id = Number(params.id)
      if (!Number.isInteger(id) || id < 1) {
        return response.badRequest({
          success: false,
          message: 'Invalid user id',
        })
      }

      const { roleId } = await request.validateUsing(assignRoleValidator)

      const user = await User.find(id)
      if (!user) {
        return response.notFound({
          success: false,
          message: messages.common_messages_record_not_found || 'User not found',
        })
      }

      const role = await Role.find(roleId)
      if (!role) {
        return response.notFound({
          success: false,
          message: 'Role not found',
        })
      }

      await user.related('userRoles').sync([roleId], false)

      // Reload with relationships
      const updated = await preloadRelations(User.query().where('id', id)).firstOrFail()

      return response.ok({
        success: true,
        message: 'Role assigned successfully',
        data: buildUserResponse(updated),
      })
    } catch (error: unknown) {
      console.error('❌ Error in assignRole:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to assign role',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * DELETE /api/v1/users/:id/roles/:roleId
   * Remove role from user
   */
  async removeRole({ params, response }: HttpContext) {
    try {
      const userId = Number(params.id)
      const roleId = Number(params.roleId)

      if (!Number.isInteger(userId) || userId < 1 || !Number.isInteger(roleId) || roleId < 1) {
        return response.badRequest({
          success: false,
          message: 'Invalid parameters',
        })
      }

      const user = await User.find(userId)
      if (!user) {
        return response.notFound({
          success: false,
          message: messages.common_messages_record_not_found || 'User not found',
        })
      }

      await user.related('userRoles').detach([roleId])

      return response.ok({
        success: true,
        message: 'Role removed successfully',
      })
    } catch (error: unknown) {
      console.error('❌ Error in removeRole:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to remove role',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * POST /api/v1/users/bulk
   * Bulk actions on users
   */
  async bulkAction({ request, response }: HttpContext) {
    try {
      const { userIds, action, roleId } = await request.validateUsing(bulkActionValidator)

      if (userIds.length === 0) {
        return response.badRequest({
          success: false,
          message: 'No user IDs provided',
        })
      }

      const users = await User.query().whereIn('id', userIds)
      if (users.length === 0) {
        return response.notFound({
          success: false,
          message: 'No users found',
        })
      }

      let affectedCount = 0
      const now = DateTime.now()

      await db.transaction(async (trx) => {
        for (const user of users) {
          user.useTransaction(trx)
          const userType = user.userType as UserType

          switch (action) {
            case 'activate':
              user.isActive = true
              await user.save()

              if (userType === 'financial_analyst' && user.financialAnalystId) {
                await FinancialAnalyst.query({ client: trx })
                  .where('id', user.financialAnalystId)
                  .update({ isActive: true })
              } else if (userType === 'safety_officer' && user.safetyOfficerId) {
                await SafetyOfficer.query({ client: trx })
                  .where('id', user.safetyOfficerId)
                  .update({ isActive: true })
              }
              affectedCount++
              break

            case 'deactivate':
              user.isActive = false
              await user.save()

              if (userType === 'financial_analyst' && user.financialAnalystId) {
                await FinancialAnalyst.query({ client: trx })
                  .where('id', user.financialAnalystId)
                  .update({ isActive: false })
              } else if (userType === 'safety_officer' && user.safetyOfficerId) {
                await SafetyOfficer.query({ client: trx })
                  .where('id', user.safetyOfficerId)
                  .update({ isActive: false })
              }
              affectedCount++
              break

            case 'delete':
              user.isActive = false
              await user.save()

              if (userType === 'driver' && user.driverId) {
                await Driver.query({ client: trx })
                  .where('id', user.driverId)
                  .update({ deletedAt: now })
              } else if (userType === 'financial_analyst' && user.financialAnalystId) {
                await FinancialAnalyst.query({ client: trx })
                  .where('id', user.financialAnalystId)
                  .update({ deletedAt: now })
              } else if (userType === 'safety_officer' && user.safetyOfficerId) {
                await SafetyOfficer.query({ client: trx })
                  .where('id', user.safetyOfficerId)
                  .update({ deletedAt: now })
              } else if (userType === 'fleet_manager' && user.fleetManagerId) {
                await FleetManager.query({ client: trx })
                  .where('id', user.fleetManagerId)
                  .update({ deletedAt: now })
              }
              affectedCount++
              break

            case 'assign_role':
              if (!roleId) {
                throw new Error('Role ID required for assign_role action')
              }
              const role = await Role.find(roleId, { client: trx })
              if (!role) {
                throw new Error('Role not found')
              }
              await user.related('userRoles').sync([roleId], false, trx) // false to not detach existing roles
              affectedCount++
              break
          }
        }
      })

      return response.ok({
        success: true,
        message: `${action} action completed on ${affectedCount} users`,
        affectedCount,
      })
    } catch (error: unknown) {
      console.error('❌ Error in bulkAction:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to perform bulk action',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * GET /api/v1/users/stats
   * Get user statistics
   */
  async stats({ response }: HttpContext) {
    try {
      const totalUsers = await User.query().count('* as total')
      const totalActive = await User.query().where('is_active', true).count('* as total')

      const typeStats = await User.query()
        .select('user_type')
        .select(db.raw('COUNT(*) as count'))
        .groupBy('user_type')

      return response.ok({
        success: true,
        data: {
          total: totalUsers[0]?.$extras?.total || 0,
          active: totalActive[0]?.$extras?.total || 0,
          inactive: (totalUsers[0]?.$extras?.total || 0) - (totalActive[0]?.$extras?.total || 0),
          byType: typeStats.map((stat) => ({
            type: stat.userType,
            count: Number(stat.$extras?.count || 0),
          })),
        },
      })
    } catch (error: unknown) {
      console.error('❌ Error in stats:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to fetch stats',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * GET /api/v1/users/me/permissions
   * Get current user's permissions
   */
  async getMyPermissions({ auth, response }: HttpContext) {
    try {
      const user = auth.user
      if (!user) {
        return response.unauthorized({
          success: false,
          message: messages.user_not_authenticated || 'Not authenticated',
        })
      }

      const userWithPermissions = await User.query()
        .where('id', user.id)
        .preload('userRoles', (query) => {
          query.preload('permissions')
        })
        .first()

      if (!userWithPermissions) {
        return response.notFound({
          success: false,
          message: messages.user_not_found || 'User not found',
        })
      }

      const permissions = userWithPermissions.userRoles.flatMap((role) =>
        role.permissions ? role.permissions.map((p) => p.permissionKey) : []
      )

      return response.ok({
        success: true,
        permissions: [...new Set(permissions)],
      })
    } catch (error: unknown) {
      console.error('❌ Error in getMyPermissions:', error)
      return response.internalServerError({
        success: false,
        message: messages.common_messages_record_fetch_error || 'Failed to get permissions',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }
}