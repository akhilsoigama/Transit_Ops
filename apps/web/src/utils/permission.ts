export const PermissionKeys = {
  // ========== TOP LEVEL MODULE ACCESS ==========
  ADMIN_MANAGEMENT_ACCESS: 'admin_management_access',
  CORE_MANAGEMENT_ACCESS: 'core_management_access',
  DASHBOARD_ACCESS: 'dashboard_access',
  VEHICLE_MANAGEMENT_ACCESS: 'vehicle_management_access',
  DRIVER_MANAGEMENT_ACCESS: 'driver_management_access',
  TRIP_MANAGEMENT_ACCESS: 'trip_management_access',
  MAINTENANCE_MANAGEMENT_ACCESS: 'maintenance_management_access',
  FUEL_EXPENSE_MANAGEMENT_ACCESS: 'fuel_expense_management_access',
  REPORTS_ANALYTICS_ACCESS: 'reports_analytics_access',
  SETTINGS_ACCESS: 'settings_access',

  // ========== CORE MODULES ==========
  // Role & Permission Management
  ROLES_VIEW: 'roles_view',
  ROLES_CREATE: 'roles_create',
  ROLES_UPDATE: 'roles_update',
  ROLES_DELETE: 'roles_delete',
  ROLES_LIST: 'roles_list',

  PERMISSIONS_VIEW: 'permissions_view',

  // User Management
  USERS_CREATE: 'users_create',
  USERS_UPDATE: 'users_update',
  USERS_VIEW: 'users_view',
  USERS_LIST: 'users_list',
  USERS_DELETE: 'users_delete',

  USER_ROLES_ASSIGN: 'user_roles_assign',
  USER_ROLES_REMOVE: 'user_roles_remove',
  USER_ROLES_VIEW: 'user_roles_view',

  // ========== VEHICLE MANAGEMENT MODULE ==========
  // Vehicle Registry (Section 3.3)
  VEHICLE_VIEW: 'vehicle_view',
  VEHICLE_CREATE: 'vehicle_create',
  VEHICLE_UPDATE: 'vehicle_update',
  VEHICLE_DELETE: 'vehicle_delete',
  VEHICLE_LIST: 'vehicle_list',
  VEHICLE_STATUS_UPDATE: 'vehicle_status_update', // Available/On Trip/In Shop/Retired

  // ========== DRIVER MANAGEMENT MODULE ==========
  // Driver Profiles (Section 3.4)
  DRIVER_VIEW: 'driver_view',
  DRIVER_CREATE: 'driver_create',
  DRIVER_UPDATE: 'driver_update',
  DRIVER_DELETE: 'driver_delete',
  DRIVER_LIST: 'driver_list',
  DRIVER_STATUS_UPDATE: 'driver_status_update', // Available/On Trip/Off Duty/Suspended
  DRIVER_LICENSE_VIEW: 'driver_license_view',
  DRIVER_SAFETY_SCORE_UPDATE: 'driver_safety_score_update',

  // ========== TRIP MANAGEMENT MODULE ==========
  // Trip Lifecycle (Section 3.5)
  TRIP_VIEW: 'trip_view',
  TRIP_CREATE: 'trip_create',
  TRIP_UPDATE: 'trip_update',
  TRIP_DELETE: 'trip_delete',
  TRIP_LIST: 'trip_list',
  TRIP_DISPATCH_ACCESS: 'trip_dispatch_access', // Draft -> Dispatched
  TRIP_COMPLETE_ACCESS: 'trip_complete_access', // Dispatched -> Completed
  TRIP_CANCEL_ACCESS: 'trip_cancel_access', // Dispatched -> Cancelled

  // ========== MAINTENANCE MANAGEMENT MODULE ==========
  // Maintenance Log (Section 3.6)
  MAINTENANCE_VIEW: 'maintenance_view',
  MAINTENANCE_CREATE: 'maintenance_create',
  MAINTENANCE_UPDATE: 'maintenance_update',
  MAINTENANCE_DELETE: 'maintenance_delete',
  MAINTENANCE_LIST: 'maintenance_list',
  MAINTENANCE_CLOSE_ACCESS: 'maintenance_close_access', // restores vehicle to Available

  // ========== FUEL & EXPENSE MANAGEMENT MODULE ==========
  // Fuel Logs & Expenses (Section 3.7)
  FUEL_LOG_VIEW: 'fuel_log_view',
  FUEL_LOG_CREATE: 'fuel_log_create',
  FUEL_LOG_UPDATE: 'fuel_log_update',
  FUEL_LOG_DELETE: 'fuel_log_delete',
  FUEL_LOG_LIST: 'fuel_log_list',

  EXPENSE_VIEW: 'expense_view',
  EXPENSE_CREATE: 'expense_create',
  EXPENSE_UPDATE: 'expense_update',
  EXPENSE_DELETE: 'expense_delete',
  EXPENSE_LIST: 'expense_list',

  // ========== REPORTS & ANALYTICS MODULE ==========
  // Reports (Section 3.8)
  REPORT_FLEET_UTILIZATION_VIEW: 'report_fleet_utilization_view',
  REPORT_FUEL_EFFICIENCY_VIEW: 'report_fuel_efficiency_view',
  REPORT_OPERATIONAL_COST_VIEW: 'report_operational_cost_view',
  REPORT_VEHICLE_ROI_VIEW: 'report_vehicle_roi_view',
  REPORT_EXPORT_CSV: 'report_export_csv',
  REPORT_EXPORT_PDF: 'report_export_pdf',

  // ========== DASHBOARD MODULE ==========
  // KPIs & Filters (Section 3.2)
  DASHBOARD_OVERVIEW_VIEW: 'dashboard_overview_view',
  DASHBOARD_FILTER_ACCESS: 'dashboard_filter_access',
} as const;

// Union type of every permission value, e.g. 'vehicle_view' | 'trip_create' | ...
export type PermissionKey =
  (typeof PermissionKeys)[keyof typeof PermissionKeys];

export const PermissionModules = {
  CORE: {
    name: 'Core System',
    permissions: [
      PermissionKeys.ROLES_VIEW,
      PermissionKeys.ROLES_CREATE,
      PermissionKeys.ROLES_UPDATE,
      PermissionKeys.ROLES_DELETE,
      PermissionKeys.ROLES_LIST,
      PermissionKeys.PERMISSIONS_VIEW,
      PermissionKeys.USERS_CREATE,
      PermissionKeys.USERS_UPDATE,
      PermissionKeys.USERS_VIEW,
      PermissionKeys.USERS_LIST,
      PermissionKeys.USERS_DELETE,
      PermissionKeys.USER_ROLES_ASSIGN,
      PermissionKeys.USER_ROLES_REMOVE,
      PermissionKeys.USER_ROLES_VIEW,
    ]
  },
  VEHICLE_MANAGEMENT: {
    name: 'Vehicle Management',
    permissions: [
      PermissionKeys.VEHICLE_VIEW,
      PermissionKeys.VEHICLE_CREATE,
      PermissionKeys.VEHICLE_UPDATE,
      PermissionKeys.VEHICLE_DELETE,
      PermissionKeys.VEHICLE_LIST,
      PermissionKeys.VEHICLE_STATUS_UPDATE,
    ]
  },
  DRIVER_MANAGEMENT: {
    name: 'Driver Management',
    permissions: [
      PermissionKeys.DRIVER_VIEW,
      PermissionKeys.DRIVER_CREATE,
      PermissionKeys.DRIVER_UPDATE,
      PermissionKeys.DRIVER_DELETE,
      PermissionKeys.DRIVER_LIST,
      PermissionKeys.DRIVER_STATUS_UPDATE,
      PermissionKeys.DRIVER_LICENSE_VIEW,
      PermissionKeys.DRIVER_SAFETY_SCORE_UPDATE,
    ]
  },
  TRIP_MANAGEMENT: {
    name: 'Trip Management',
    permissions: [
      PermissionKeys.TRIP_VIEW,
      PermissionKeys.TRIP_CREATE,
      PermissionKeys.TRIP_UPDATE,
      PermissionKeys.TRIP_DELETE,
      PermissionKeys.TRIP_LIST,
      PermissionKeys.TRIP_DISPATCH_ACCESS,
      PermissionKeys.TRIP_COMPLETE_ACCESS,
      PermissionKeys.TRIP_CANCEL_ACCESS,
    ]
  },
  MAINTENANCE_MANAGEMENT: {
    name: 'Maintenance Management',
    permissions: [
      PermissionKeys.MAINTENANCE_VIEW,
      PermissionKeys.MAINTENANCE_CREATE,
      PermissionKeys.MAINTENANCE_UPDATE,
      PermissionKeys.MAINTENANCE_DELETE,
      PermissionKeys.MAINTENANCE_LIST,
      PermissionKeys.MAINTENANCE_CLOSE_ACCESS,
    ]
  },
  FUEL_EXPENSE_MANAGEMENT: {
    name: 'Fuel & Expense Management',
    permissions: [
      PermissionKeys.FUEL_LOG_VIEW,
      PermissionKeys.FUEL_LOG_CREATE,
      PermissionKeys.FUEL_LOG_UPDATE,
      PermissionKeys.FUEL_LOG_DELETE,
      PermissionKeys.FUEL_LOG_LIST,
      PermissionKeys.EXPENSE_VIEW,
      PermissionKeys.EXPENSE_CREATE,
      PermissionKeys.EXPENSE_UPDATE,
      PermissionKeys.EXPENSE_DELETE,
      PermissionKeys.EXPENSE_LIST,
    ]
  },
  REPORTS_ANALYTICS: {
    name: 'Reports & Analytics',
    permissions: [
      PermissionKeys.REPORT_FLEET_UTILIZATION_VIEW,
      PermissionKeys.REPORT_FUEL_EFFICIENCY_VIEW,
      PermissionKeys.REPORT_OPERATIONAL_COST_VIEW,
      PermissionKeys.REPORT_VEHICLE_ROI_VIEW,
      PermissionKeys.REPORT_EXPORT_CSV,
      PermissionKeys.REPORT_EXPORT_PDF,
    ]
  },
  DASHBOARD: {
    name: 'Dashboard',
    permissions: [
      PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
      PermissionKeys.DASHBOARD_FILTER_ACCESS,
    ]
  },
} as const;

export const permissions = Object.values(PermissionKeys).map((key) => ({
  permissionName: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
  permissionKey: key,
}));

// Single selection utility
export const getModulePermissions = (moduleKey: keyof typeof PermissionModules) => {
  return PermissionModules[moduleKey].permissions;
};

export const getAllModuleNames = () => {
  return Object.entries(PermissionModules).map(([key, module]) => ({
    key: key as keyof typeof PermissionModules,
    name: module.name,
    permissionCount: module.permissions.length
  }));
};

// ---------------------------------------------------------------------------
// Default role -> permission mapping (Section 2 - Target Users)
// Use this to seed roles: Fleet Manager, Driver, Safety Officer, Financial Analyst
// ---------------------------------------------------------------------------
export const RolePermissions = {
  FLEET_MANAGER: [
    PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
    PermissionKeys.DASHBOARD_FILTER_ACCESS,
    ...PermissionModules.VEHICLE_MANAGEMENT.permissions,
    PermissionKeys.DRIVER_VIEW,
    PermissionKeys.DRIVER_LIST,
    PermissionKeys.TRIP_VIEW,
    PermissionKeys.TRIP_LIST,
    ...PermissionModules.MAINTENANCE_MANAGEMENT.permissions,
    PermissionKeys.FUEL_LOG_VIEW,
    PermissionKeys.FUEL_LOG_CREATE,
    PermissionKeys.FUEL_LOG_UPDATE,
    PermissionKeys.EXPENSE_VIEW,
    PermissionKeys.EXPENSE_CREATE,
    PermissionKeys.EXPENSE_UPDATE,
    PermissionKeys.REPORT_FLEET_UTILIZATION_VIEW,
    PermissionKeys.REPORT_OPERATIONAL_COST_VIEW,
    PermissionKeys.REPORT_EXPORT_CSV,
    PermissionKeys.REPORT_EXPORT_PDF,
  ],
  DRIVER: [
    PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
    PermissionKeys.VEHICLE_VIEW,
    PermissionKeys.VEHICLE_LIST,
    PermissionKeys.DRIVER_VIEW,
    PermissionKeys.DRIVER_LIST,
    ...PermissionModules.TRIP_MANAGEMENT.permissions,
    PermissionKeys.FUEL_LOG_VIEW,
    PermissionKeys.FUEL_LOG_CREATE,
  ],
  SAFETY_OFFICER: [
    PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
    PermissionKeys.VEHICLE_VIEW,
    PermissionKeys.VEHICLE_LIST,
    ...PermissionModules.DRIVER_MANAGEMENT.permissions,
    PermissionKeys.TRIP_VIEW,
    PermissionKeys.TRIP_LIST,
    PermissionKeys.REPORT_EXPORT_CSV,
    PermissionKeys.REPORT_EXPORT_PDF,
  ],
  FINANCIAL_ANALYST: [
    PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
    PermissionKeys.VEHICLE_VIEW,
    PermissionKeys.VEHICLE_LIST,
    PermissionKeys.MAINTENANCE_VIEW,
    PermissionKeys.MAINTENANCE_LIST,
    PermissionKeys.FUEL_LOG_VIEW,
    PermissionKeys.FUEL_LOG_LIST,
    ...PermissionModules.FUEL_EXPENSE_MANAGEMENT.permissions,
    ...PermissionModules.REPORTS_ANALYTICS.permissions,
  ],
} as const;