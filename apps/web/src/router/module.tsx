// router/module.ts
import {
  FaTachometerAlt,
  FaPlus,
  FaList,
  FaChartLine,
  FaChartBar,
  FaUserShield,
  FaUsers,
  FaTruck,
  FaIdCard,
  FaRoute,
  FaShippingFast,
  FaTools,
  FaWrench,
  FaGasPump,
  FaMoneyBillWave,
  FaFileCsv,
  FaFilePdf,
  FaCog,
  FaClipboardList,
  FaBoxes,
} from 'react-icons/fa';
import { PermissionKeys } from '../utils/permission';
import type { Module } from '../types/sidebar';

export const modules: Module[] = [
  {
    moduleName: "Dashboard",
    // Module-level access: Check if user has ANY dashboard-related permission
    permissions: [
      PermissionKeys.DASHBOARD_ACCESS,
      PermissionKeys.DASHBOARD_OVERVIEW_VIEW,
      PermissionKeys.DASHBOARD_FILTER_ACCESS,
    ],
    links: [
      {
        to: '/dashboard/overview',
        label: 'Overview',
        icon: <FaTachometerAlt className="size-6" />,
        permissions: [PermissionKeys.DASHBOARD_OVERVIEW_VIEW],
      },
      {
        to: '/dashboard/settings',
        label: 'Settings',
        icon: <FaCog className="size-6" />,
        permissions: [PermissionKeys.SETTINGS_ACCESS],
      },
    ],
  },
  {
    moduleName: "Core Management",
    // Module-level access: Check if user has ANY core management permission
    permissions: [
      PermissionKeys.CORE_MANAGEMENT_ACCESS,
      PermissionKeys.ROLES_VIEW,
      PermissionKeys.ROLES_LIST,
      PermissionKeys.USERS_VIEW,
      PermissionKeys.USERS_LIST,
      PermissionKeys.FLEET_MANAGERS_VIEW,
      PermissionKeys.FLEET_MANAGERS_LIST,
    ],
    links: [
      {
        to: '/dashboard/core-management/rolePermission',
        label: 'Role & Permission',
        icon: <FaUserShield className="size-6" />,
        permissions: [PermissionKeys.ROLES_VIEW, PermissionKeys.ROLES_LIST],
        subLinks: [
          {
            to: '/dashboard/core-management/rolePermission/new',
            label: 'Create Role',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.ROLES_CREATE],
          },
          {
            to: '/dashboard/core-management/rolePermission/list',
            label: 'Role List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.ROLES_LIST, PermissionKeys.ROLES_VIEW],
          },
        ],
      },
      {
        to: '/dashboard/core-management/users',
        label: 'Users',
        icon: <FaUsers className="size-6" />,
        permissions: [PermissionKeys.USERS_VIEW, PermissionKeys.USERS_LIST],
        subLinks: [
          {
            to: '/dashboard/core-management/users/new',
            label: 'Add User',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.USERS_CREATE],
          },
          {
            to: '/dashboard/core-management/users/list',
            label: 'User List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.USERS_LIST, PermissionKeys.USERS_VIEW],
          },
        ],
      },
      {
        to: '/dashboard/core-management/fleet-managers',
        label: 'Fleet Managers',
        icon: <FaUserShield className="size-6" />,
        permissions: [PermissionKeys.FLEET_MANAGERS_VIEW, PermissionKeys.FLEET_MANAGERS_LIST],
        subLinks: [
          {
            to: '/dashboard/core-management/fleet-managers/new',
            label: 'Add Fleet Manager',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.FLEET_MANAGERS_CREATE],
          },
          {
            to: '/dashboard/core-management/fleet-managers/list',
            label: 'Fleet Manager List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.FLEET_MANAGERS_LIST, PermissionKeys.FLEET_MANAGERS_VIEW],
          },
        ],
      },
    ],
  },
  {
    moduleName: "Vehicle Management",
    permissions: [
      PermissionKeys.VEHICLE_MANAGEMENT_ACCESS,
      PermissionKeys.VEHICLE_VIEW,
      PermissionKeys.VEHICLE_LIST,
    ],
    links: [
      {
        to: '/dashboard/vehicle-management/vehicles',
        label: 'Vehicle Registry',
        icon: <FaTruck className="size-6" />,
        permissions: [PermissionKeys.VEHICLE_VIEW, PermissionKeys.VEHICLE_LIST],
        subLinks: [
          {
            to: '/dashboard/vehicle-management/vehicles/new',
            label: 'Register Vehicle',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.VEHICLE_CREATE],
          },
          {
            to: '/dashboard/vehicle-management/vehicles/list',
            label: 'Vehicle List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.VEHICLE_LIST, PermissionKeys.VEHICLE_VIEW],
          },
        ],
      },
    ],
  },
  {
    moduleName: "Driver Management",
    permissions: [
      PermissionKeys.DRIVER_MANAGEMENT_ACCESS,
      PermissionKeys.DRIVER_VIEW,
      PermissionKeys.DRIVER_LIST,
    ],
    links: [
      {
        to: '/dashboard/driver-management/drivers',
        label: 'Drivers',
        icon: <FaIdCard className="size-6" />,
        permissions: [PermissionKeys.DRIVER_VIEW, PermissionKeys.DRIVER_LIST],
        subLinks: [
          {
            to: '/dashboard/driver-management/drivers/new',
            label: 'Add Driver',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.DRIVER_CREATE],
          },
          {
            to: '/dashboard/driver-management/drivers/list',
            label: 'Driver List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.DRIVER_LIST, PermissionKeys.DRIVER_VIEW],
          },
        ],
      },
    ],
  },
  {
    moduleName: "Trip Management",
    // Module-level access: Check if user has ANY trip management permission
    permissions: [
      PermissionKeys.TRIP_MANAGEMENT_ACCESS,
      PermissionKeys.TRIP_VIEW,
      PermissionKeys.TRIP_LIST,
    ],
    links: [
      {
        to: '/dashboard/trip-management/trips',
        label: 'Trips',
        icon: <FaRoute className="size-6" />,
        permissions: [PermissionKeys.TRIP_VIEW, PermissionKeys.TRIP_LIST],
        subLinks: [
          {
            to: '/dashboard/trip-management/trips/new',
            label: 'Create Trip',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.TRIP_CREATE],
          },
          {
            to: '/dashboard/trip-management/trips/list',
            label: 'Trip List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.TRIP_LIST, PermissionKeys.TRIP_VIEW],
          },
          {
            to: '/dashboard/trip-management/trips/dispatch',
            label: 'Dispatch',
            icon: <FaShippingFast className="size-6" />,
            permissions: [PermissionKeys.TRIP_DISPATCH_ACCESS],
          },
        ],
      },
    ],
  },
  {
    moduleName: "Maintenance Management",
    // Module-level access: Check if user has ANY maintenance management permission
    permissions: [
      PermissionKeys.MAINTENANCE_MANAGEMENT_ACCESS,
      PermissionKeys.MAINTENANCE_VIEW,
      PermissionKeys.MAINTENANCE_LIST,
    ],
    links: [
      {
        to: '/dashboard/maintenance-management/logs',
        label: 'Maintenance Logs',
        icon: <FaTools className="size-6" />,
        permissions: [PermissionKeys.MAINTENANCE_VIEW, PermissionKeys.MAINTENANCE_LIST],
        subLinks: [
          {
            to: '/dashboard/maintenance-management/logs/new',
            label: 'New Maintenance Record',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.MAINTENANCE_CREATE],
          },
          {
            to: '/dashboard/maintenance-management/logs/list',
            label: 'Maintenance List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.MAINTENANCE_LIST, PermissionKeys.MAINTENANCE_VIEW],
          },
          {
            to: '/dashboard/maintenance-management/logs/close',
            label: 'Close Maintenance',
            icon: <FaWrench className="size-6" />,
            permissions: [PermissionKeys.MAINTENANCE_CLOSE_ACCESS],
          },
        ],
      },
    ],
  },
  {
    moduleName: "Fuel & Expense Management",
    // Module-level access: Check if user has ANY fuel/expense management permission
    permissions: [
      PermissionKeys.FUEL_EXPENSE_MANAGEMENT_ACCESS,
      PermissionKeys.FUEL_LOG_VIEW,
      PermissionKeys.FUEL_LOG_LIST,
      PermissionKeys.EXPENSE_VIEW,
      PermissionKeys.EXPENSE_LIST,
    ],
    links: [
      {
        to: '/dashboard/fuel-expense-management/fuel-logs',
        label: 'Fuel Logs',
        icon: <FaGasPump className="size-6" />,
        permissions: [PermissionKeys.FUEL_LOG_VIEW, PermissionKeys.FUEL_LOG_LIST],
        subLinks: [
          {
            to: '/dashboard/fuel-expense-management/fuel-logs/new',
            label: 'Add Fuel Log',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.FUEL_LOG_CREATE],
          },
          {
            to: '/dashboard/fuel-expense-management/fuel-logs/list',
            label: 'Fuel Log List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.FUEL_LOG_LIST, PermissionKeys.FUEL_LOG_VIEW],
          },
        ],
      },
      {
        to: '/dashboard/fuel-expense-management/expenses',
        label: 'Expenses',
        icon: <FaMoneyBillWave className="size-6" />,
        permissions: [PermissionKeys.EXPENSE_VIEW, PermissionKeys.EXPENSE_LIST],
        subLinks: [
          {
            to: '/dashboard/fuel-expense-management/expenses/new',
            label: 'Add Expense',
            icon: <FaPlus className="size-6" />,
            permissions: [PermissionKeys.EXPENSE_CREATE],
          },
          {
            to: '/dashboard/fuel-expense-management/expenses/list',
            label: 'Expense List',
            icon: <FaList className="size-6" />,
            permissions: [PermissionKeys.EXPENSE_LIST, PermissionKeys.EXPENSE_VIEW],
          },
        ],
      },
    ],
  },
  {
    moduleName: "Reports & Analytics",
    permissions: [
      PermissionKeys.REPORTS_ANALYTICS_ACCESS,
      PermissionKeys.REPORT_FLEET_UTILIZATION_VIEW,
      PermissionKeys.REPORT_FUEL_EFFICIENCY_VIEW,
      PermissionKeys.REPORT_OPERATIONAL_COST_VIEW,
      PermissionKeys.REPORT_VEHICLE_ROI_VIEW,
    ],
    links: [
      {
        to: '/dashboard/reports/fleet-utilization',
        label: 'Fleet Utilization',
        icon: <FaChartBar className="size-6" />,
        permissions: [PermissionKeys.REPORT_FLEET_UTILIZATION_VIEW],
      },
      {
        to: '/dashboard/reports/fuel-efficiency',
        label: 'Fuel Efficiency',
        icon: <FaChartLine className="size-6" />,
        permissions: [PermissionKeys.REPORT_FUEL_EFFICIENCY_VIEW],
      },
      {
        to: '/dashboard/reports/operational-cost',
        label: 'Operational Cost',
        icon: <FaClipboardList className="size-6" />,
        permissions: [PermissionKeys.REPORT_OPERATIONAL_COST_VIEW],
      },
      {
        to: '/dashboard/reports/vehicle-roi',
        label: 'Vehicle ROI',
        icon: <FaBoxes className="size-6" />,
        permissions: [PermissionKeys.REPORT_VEHICLE_ROI_VIEW],
        subLinks: [
          {
            to: '/dashboard/reports/vehicle-roi/export-csv',
            label: 'Export CSV',
            icon: <FaFileCsv className="size-6" />,
            permissions: [PermissionKeys.REPORT_EXPORT_CSV],
          },
          {
            to: '/dashboard/reports/vehicle-roi/export-pdf',
            label: 'Export PDF',
            icon: <FaFilePdf className="size-6" />,
            permissions: [PermissionKeys.REPORT_EXPORT_PDF],
          },
        ],
      },
    ],
  },
];