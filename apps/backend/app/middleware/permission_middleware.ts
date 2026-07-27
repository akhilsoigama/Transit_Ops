import { PermissionKeys } from '#database/constant/permission'
import PermissionsResolverService from '#services/permission_resolver_service'
import { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import auditLogger from '../infrastructure/logging/AuditLogger.ts'

type ExtendedPermissionKeys = PermissionKeys | string

const PermissionMapping: Record<string, PermissionKeys> = {
    'roles_view': PermissionKeys.ROLES_VIEW,
    'roles_create': PermissionKeys.ROLES_CREATE,
    'roles_update': PermissionKeys.ROLES_UPDATE,
    'roles_delete': PermissionKeys.ROLES_DELETE,
    'roles_list': PermissionKeys.ROLES_LIST,
    'permissions_view': PermissionKeys.PERMISSIONS_VIEW,
    'users_create': PermissionKeys.USERS_CREATE,
    'users_update': PermissionKeys.USERS_UPDATE,
    'users_view': PermissionKeys.USERS_VIEW,    
'users_list': PermissionKeys.USERS_LIST,
    'users_delete': PermissionKeys.USERS_DELETE,
    'user_roles_assign': PermissionKeys.USER_ROLES_ASSIGN,
    'admin_management_access': PermissionKeys.ADMIN_MANAGEMENT_ACCESS,
    'core_management_access': PermissionKeys.CORE_MANAGEMENT_ACCESS,
    'dashboard_access': PermissionKeys.DASHBOARD_ACCESS,
    'vehicle_management_access': PermissionKeys.VEHICLE_MANAGEMENT_ACCESS,
    'driver_management_access': PermissionKeys.DRIVER_MANAGEMENT_ACCESS,
    'trip_management_access': PermissionKeys.TRIP_MANAGEMENT_ACCESS, 
   'maintenance_management_access': PermissionKeys.MAINTENANCE_MANAGEMENT_ACCESS,
    'fuel_expense_management_access': PermissionKeys.FUEL_EXPENSE_MANAGEMENT_ACCESS,
    'reports_analytics_access': PermissionKeys.REPORTS_ANALYTICS_ACCESS,
    'settings_access': PermissionKeys.SETTINGS_ACCESS,
    'user_roles_remove': PermissionKeys.USER_ROLES_REMOVE,
    'user_roles_view': PermissionKeys.USER_ROLES_VIEW,
    'vehicle_view': PermissionKeys.VEHICLE_VIEW,
    'vehicle_create': PermissionKeys.VEHICLE_CREATE,
    'vehicle_update': PermissionKeys.VEHICLE_UPDATE,
    'vehicle_delete': PermissionKeys.VEHICLE_DELETE,
    'vehicle_list': PermissionKeys.VEHICLE_LIST,
    'driver_view': PermissionKeys.DRIVER_VIEW,
    'driver_create': PermissionKeys.DRIVER_CREATE,
    'driver_update': PermissionKeys.DRIVER_UPDATE,
    'driver_delete': PermissionKeys.DRIVER_DELETE,
    'driver_list': PermissionKeys.DRIVER_LIST,
    'trip_view': PermissionKeys.TRIP_VIEW,
    'trip_create': PermissionKeys.TRIP_CREATE,
    'trip_update': PermissionKeys.TRIP_UPDATE,
    'trip_delete': PermissionKeys.TRIP_DELETE,
    'trip_list': PermissionKeys.TRIP_LIST,
    'maintenance_view': PermissionKeys.MAINTENANCE_VIEW,
    'maintenance_create': PermissionKeys.MAINTENANCE_CREATE,
    'maintenance_update': PermissionKeys.MAINTENANCE_UPDATE,
    'maintenance_delete': PermissionKeys.MAINTENANCE_DELETE,
    'maintenance_list': PermissionKeys.MAINTENANCE_LIST,
    'fuel_log_view': PermissionKeys.FUEL_LOG_VIEW,
    'fuel_log_create': PermissionKeys.FUEL_LOG_CREATE,
    'fuel_log_update': PermissionKeys.FUEL_LOG_UPDATE,
    'fuel_log_delete': PermissionKeys.FUEL_LOG_DELETE,
    'fuel_log_list': PermissionKeys.FUEL_LOG_LIST,
    'expense_view': PermissionKeys.EXPENSE_VIEW,
    'expense_create': PermissionKeys.EXPENSE_CREATE,
    'expense_update': PermissionKeys.EXPENSE_UPDATE,
    'expense_delete': PermissionKeys.EXPENSE_DELETE,
    'expense_list': PermissionKeys.EXPENSE_LIST,
    'report_fleet_utilization_view': PermissionKeys.REPORT_FLEET_UTILIZATION_VIEW,
    'report_fuel_efficiency_view': PermissionKeys.REPORT_FUEL_EFFICIENCY_VIEW,
    'report_operational_cost_view': PermissionKeys.REPORT_OPERATIONAL_COST_VIEW,
    'report_vehicle_roi_view': PermissionKeys.REPORT_VEHICLE_ROI_VIEW,
    'report_export_csv': PermissionKeys.REPORT_EXPORT_CSV,
    'report_export_pdf': PermissionKeys.REPORT_EXPORT_PDF,
    'dashboard_overview_view': PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
    'dashboard_filter_access': PermissionKeys.DASHBOARD_FILTER_ACCESS,
    
}

function hasEquivalentViewPermission(
  required: PermissionKeys[],
  userPermissions: PermissionKeys[]
): boolean {
  for (const perm of required) {
    const permissionKey = perm.toString().toLowerCase()
    if (permissionKey.endsWith('_list')) {
      const equivalentView = permissionKey.replace(/_list$/, '_view') as PermissionKeys
      if (userPermissions.includes(equivalentView)) {
        return true
      }
    }
  }
  return false
}

export default class PermissionMiddleware {
  public async handle(ctx: HttpContext, next: NextFn, permissions: ExtendedPermissionKeys[] = []) {
    try {
      if (!permissions || permissions.length === 0) return next()

      const user = (ctx as unknown & { user?: unknown }).user || 
                   (ctx as unknown & { authUser?: unknown }).authUser || 
                   (ctx.request as unknown & { user?: unknown }).user || 
                   ctx.auth?.user

      if (!user) {
        return ctx.response.unauthorized({
          success: false,
          message: 'Authentication required - user not found in context.',
        })
      }

      const userRecord =
        typeof user === 'object' && user !== null ? (user as Record<string, unknown>) : null
      const userType = typeof userRecord?.userType === 'string' ? userRecord.userType : undefined

      if (userType && ['super_admin', 'admin', 'system_admin'].includes(userType)) {
        return next()
      }

      const validPermissions: PermissionKeys[] = permissions
        .map((perm) => {
          const lowerKey = perm.toString().toLowerCase()
          if (Object.values(PermissionKeys).includes(perm as PermissionKeys)) {
            return perm as PermissionKeys
          }
          return PermissionMapping[lowerKey]
        })
        .filter((p): p is PermissionKeys => Boolean(p))

      if (validPermissions.length === 0) {
        return ctx.response.forbidden({
          success: false,
          message: 'No valid permissions specified.',
        })
      }

      const permissionsResolver = new PermissionsResolverService(ctx, user)
      const { hasPermission, userPermissions } =
        await permissionsResolver.permissionResolver(validPermissions)

      if (hasPermission || hasEquivalentViewPermission(validPermissions, userPermissions)) {
        return next()
      }

      // Log the denial for audit trail — but never expose permission details to the client
      const actorId = typeof (user as Record<string, unknown>)?.id === 'number'
        ? (user as Record<string, unknown>).id as number
        : null
      auditLogger.permissionDenied(
        actorId,
        validPermissions[0]?.toString() ?? 'unknown',
        ctx.request.ip()
      )

      return ctx.response.forbidden({
        success: false,
        message: 'Access denied.',
      })
    } catch {
      return ctx.response.internalServerError({
        success: false,
        message: 'Permission check failed.',
      })
    }
  }
}