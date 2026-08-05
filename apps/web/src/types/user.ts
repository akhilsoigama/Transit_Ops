export type UserRole =
  | 'super_admin'
  | 'Fleet_Manager'
  | 'Driver'
  | 'Safety_Officer'
  | 'Financial_Analyst';

export type UserAuthType = UserRole | 'jwt';

export type UserType =
  | 'super_admin'
  | 'Fleet_Manager'
  | 'Driver'
  | 'Safety_Officer'
  | 'Financial_Analyst';

// FIXED: added. buildUserResponse() on the backend maps roles to
// { id, name: role.roleName, key: role.roleKey } — roles arrive as
// objects, not bare strings, so `roles?: string[]` below was wrong
// and is what caused the usePermissionMatch.ts type conflict.
export interface Role {
  id: number;
  key: string;
  name: string;
}

export interface User {
  id?: number;
  email?: string;
  fullName?: string | null;
  mobile?: string;
  initials?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  data?: UserData;
  Financial_Analystid?: number | null;
  Safety_Officerid?: number | null;
  Driverid?: number | null;
  Fleet_Managerid?: number | null;

  fleet_manager?: UserFleetManagerData | null;
  driver?: UserDriverData | null;
  safety_officer?: UserSafetyOfficerData | null;
  financial_analyst?: UserFinancialAnalystData | null;

  authType?: UserAuthType;
  userType?: UserType;

  // Permissions from backend
  // FIXED: was string[] — backend sends role objects, see Role above.
  roles?: Role[];
  permissions?: string[];
  roleName?: string;
  role?: UserRole;

  // Helper methods
  isSuperAdmin?: () => boolean;
  isFleetManager?: () => boolean;
  isDriver?: () => boolean;
  isSafetyOfficer?: () => boolean;
  isFinancialAnalyst?: () => boolean;
}

export type VehicleStatus =
  | 'Available'
  | 'On Trip'
  | 'In Shop'
  | 'Retired';

export interface Vehicle {
  id: number;
  registrationNumber: string;
  model: string;
  type: string;
  loadCapacity: number;
  odometer: number;
  acquisitionCost: number;
  status: VehicleStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type DriverStatus =
  | 'Available'
  | 'On Trip'
  | 'Off Duty'
  | 'Suspended';

export interface UserDriverData {
  id: number;
  name: string;
  licenseNumber: string;
  licenseCategory: string;
  licenseExpiryDate: string;
  contactNumber: string;
  safetyScore: number;
  status: DriverStatus;
  tripCompletionRate: number;
  email?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type TripStatus =
  | 'Draft'
  | 'Dispatched'
  | 'Completed'
  | 'Cancelled';

export interface Trip {
  id: number;
  tripCode: string;
  source: string;
  destination: string;
  cargoWeight: number;
  distance: number;
  status: TripStatus;
  vehicleId: number;
  driverId: number;
  eta: string;
  vehicle?: Vehicle;
  driver?: UserDriverData;
  createdAt?: string;
  updatedAt?: string;
}

export interface MaintenanceLog {
  id: number;
  vehicleId: number;
  description: string;
  cost: number;
  date: string;
  status: 'Active' | 'Completed';
  vehicle?: Vehicle;
  createdAt?: string;
  updatedAt?: string;
}

export interface FuelLog {
  id: number;
  vehicleId: number;
  liters: number;
  cost: number;
  date: string;
  vehicle?: Vehicle;
  createdAt?: string;
  updatedAt?: string;
}

export interface Expense {
  id: number;
  vehicleId: number;
  tripId?: number;
  type: 'Fuel' | 'Toll' | 'Maintenance' | 'Other';
  amount: number;
  date: string;
  description: string;
  vehicle?: Vehicle;
  createdAt?: string;
  updatedAt?: string;
}

export interface DashboardKpis {
  activeVehicles: number;
  availableVehicles: number;
  vehiclesInMaintenance: number;
  activeTrips: number;
  pendingTrips: number;
  driversOnDuty: number;
  fleetUtilization: number;
}

export interface GeneralSettings {
  depotName: string;
  currency: string;
  distanceUnit: string;
}

export interface UserFleetManagerData {

}

export interface UserSafetyOfficerData {

}

export interface UserFinancialAnalystData {

}

export interface UserData {
  id?: number;
  email?: string;
  mobile?: string;
  fullName?: string;
  authType?: UserAuthType;
  userType?: UserType;
  roleName?: string;
  // FIXED: was string[] — see Role above.
  roles?: Role[];

  permissions?: string[] | Record<string, boolean>;

  Financial_Analystid?: number | null;
  Safety_Officerid?: number | null;
  Driverid?: number | null;
  Fleet_Managerid?: number | null;

  isActive?: boolean;

  fleet_manager?: UserFleetManagerData | null;
  driver?: UserDriverData | null;
  safety_officer?: UserSafetyOfficerData | null;
  financial_analyst?: UserFinancialAnalystData | null;

  [key: string]: unknown;
}

export const isSuperAdmin = (user: User | null): boolean =>
  user?.userType === 'super_admin' ||
  (user?.data as any)?.userType === 'super_admin' ||
  user?.authType === 'super_admin';

export const isFleetManager = (user: User | null): boolean =>
  user?.userType === 'fleet_manager' ||
  (user?.data as any)?.userType === 'fleet_manager' ||
  user?.authType === 'Fleet_Manager';

export const isDriver = (user: User | null): boolean =>
  user?.userType === 'driver' ||
  (user?.data as any)?.userType === 'driver' ||
  user?.authType === 'Driver';

export const isSafetyOfficer = (user: User | null): boolean =>
  user?.userType === 'safety_officer' ||
  (user?.data as any)?.userType === 'safety_officer' ||
  user?.authType === 'Safety_Officer';

export const isFinancialAnalyst = (user: User | null): boolean =>
  user?.userType === 'financial_analyst' ||
  (user?.data as any)?.userType === 'financial_analyst' ||
  user?.authType === 'Financial_Analyst';