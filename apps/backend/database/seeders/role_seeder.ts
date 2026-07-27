// database/seeders/RoleSeeder.ts
import { PermissionKeys } from '#database/constant/permission'
import Permission from '#models/permission'
import Role from '#models/role'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class extends BaseSeeder {
  async run() {
    await Role.updateOrCreateMany('roleKey', [
      {
        roleName: 'SUPER_ADMIN',
        roleKey: 'super_admin',
        roleDescription: 'Full system access',
        isDefault: false,
      },
      {
        roleName: 'FLEET_MANAGER',
        roleKey: 'fleet_manager',
        roleDescription: 'Fleet manager level access',
        isDefault: false,
      },
      {
        roleName: 'DRIVER',
        roleKey: 'driver',
        roleDescription: 'Driver level access',
        isDefault: false,
      },
      {
        roleName: 'FINANCIAL_ANALYST',
        roleKey: 'financial_analyst',
        roleDescription: 'Financial analyst level access',
        isDefault: false,
      },
      {
        roleName: 'SAFETY_OFFICER',
        roleKey: 'safety_officer',
        roleDescription: 'Safety officer level access',
        isDefault: false,
      }
    ])

    const roles = await Role.query().whereIn('roleKey', [
      'super_admin',
      'fleet_manager',
      'driver',
      'financial_analyst',
      'safety_officer'
    ])
    const allPermissions = await Permission.query().select(['id', 'permissionKey'])
    const permissionMap = new Map(
      allPermissions.map((permission) => [permission.permissionKey, permission.id])
    )

    const rolePermissions: Record<string, string[]> = {
      super_admin: allPermissions.map((permission) => permission.permissionKey),

      fleet_manager: [
        PermissionKeys.FLEET_MANAGERS_VIEW,
        PermissionKeys.FLEET_MANAGERS_CREATE,
        PermissionKeys.FLEET_MANAGERS_UPDATE,
        PermissionKeys.FLEET_MANAGERS_DELETE,
        PermissionKeys.DRIVER_VIEW,
        PermissionKeys.DRIVER_CREATE,
        PermissionKeys.DRIVER_UPDATE,
        PermissionKeys.DRIVER_DELETE,  
        PermissionKeys.TRIP_VIEW,
        PermissionKeys.TRIP_CREATE,
        PermissionKeys.TRIP_UPDATE,
        PermissionKeys.TRIP_DELETE,
        PermissionKeys.MAINTENANCE_VIEW,
        PermissionKeys.MAINTENANCE_CREATE,
        PermissionKeys.MAINTENANCE_UPDATE,
        PermissionKeys.MAINTENANCE_DELETE,
        PermissionKeys.FUEL_LOG_VIEW,
        PermissionKeys.FUEL_LOG_CREATE,
        PermissionKeys.FUEL_LOG_UPDATE,
        PermissionKeys.FUEL_LOG_DELETE,
        PermissionKeys.EXPENSE_VIEW,
        PermissionKeys.EXPENSE_CREATE,
        PermissionKeys.EXPENSE_UPDATE,
        PermissionKeys.EXPENSE_DELETE,
        PermissionKeys.REPORT_FLEET_UTILIZATION_VIEW,
        PermissionKeys.REPORT_FUEL_EFFICIENCY_VIEW,
        PermissionKeys.REPORT_OPERATIONAL_COST_VIEW,
        PermissionKeys.REPORT_VEHICLE_ROI_VIEW,
        PermissionKeys.REPORT_EXPORT_CSV,
        PermissionKeys.REPORT_EXPORT_PDF,
        PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
        PermissionKeys.DASHBOARD_FILTER_ACCESS,
        PermissionKeys.DASHBOARD_ACCESS   
      ],
      driver: [
        PermissionKeys.TRIP_VIEW,
        PermissionKeys.TRIP_CREATE, 
        PermissionKeys.TRIP_UPDATE,
        PermissionKeys.TRIP_DELETE,
        PermissionKeys.DRIVER_SAFETY_SCORE_UPDATE
      ],
      financial_analyst: [
        PermissionKeys.REPORT_FLEET_UTILIZATION_VIEW, 
        PermissionKeys.REPORT_FUEL_EFFICIENCY_VIEW,
        PermissionKeys.REPORT_OPERATIONAL_COST_VIEW,
        PermissionKeys.REPORT_VEHICLE_ROI_VIEW,
        PermissionKeys.REPORT_EXPORT_CSV,
        PermissionKeys.REPORT_EXPORT_PDF,
        PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
        PermissionKeys.DASHBOARD_FILTER_ACCESS,
        PermissionKeys.DASHBOARD_ACCESS
      ],
      safety_officer: [
        PermissionKeys.DRIVER_SAFETY_SCORE_UPDATE,
        PermissionKeys.MAINTENANCE_VIEW,
        PermissionKeys.MAINTENANCE_CREATE,
        PermissionKeys.MAINTENANCE_UPDATE,
        PermissionKeys.MAINTENANCE_DELETE,
        PermissionKeys.MAINTENANCE_LIST
      ]
    }

    for (const role of roles) {
      const permissionIds = (rolePermissions[role.roleKey] || [])
        .map((key) => permissionMap.get(key))
        .filter((id): id is number => id !== undefined)

      await role.related('permissions').sync(permissionIds)
    }
  }
}
