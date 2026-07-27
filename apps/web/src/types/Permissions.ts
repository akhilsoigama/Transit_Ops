// types/permission.ts
import type { PermissionKey } from '../utils/permission';

export interface Permission {
  id: number
  permissionName: string
  permissionKey: PermissionKey
  createdAt: string
  updatedAt: string
}

export interface PermissionsResponse {
  success: boolean
  data: Permission[]
}

export interface ErrorResponse {
  success: false
  message: string
  error: unknown
}