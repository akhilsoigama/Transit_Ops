// hooks/usePermissionMatch.ts
import { useMemo, useState, useEffect } from 'react';
import { useUser } from '../atoms/userAtom';
import { PermissionKeys } from '../utils/permission';

// Define the Role type locally or import from types
interface Role {
  id: number;
  key: string;
  name: string;
}

type CachedUserData = {
  roles?: string[];
  roleName?: string;
  permissions?: string[] | Record<string, boolean>;
};

// Type guard to check if a role is a string
const isStringRole = (role: any): role is string => {
  return typeof role === 'string';
};

// Type guard to check if a role is a Role object
const isRoleObject = (role: any): role is Role => {
  return typeof role === 'object' && role !== null && 'key' in role;
};

export const usePermissionsCheck = () => {
  const { user } = useUser();
  const [cachedUserData, setCachedUserData] = useState<CachedUserData | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Process user data when it changes - DIRECTLY from backend
  useEffect(() => {
    if (user?.data) {
      // Extract role keys from roles (handles both string[] and Role[])
      let roles: string[] = [];
      
      if (Array.isArray(user.data.roles)) {
        // Use a for loop to safely handle each role
        for (const role of user.data.roles) {
          if (isStringRole(role)) {
            roles.push(role);
          } else if (isRoleObject(role)) {
            roles.push(role.key);
          }
        }
      }
      
      // Get permissions directly from backend
      let permissions: string[] = [];
      
      if (Array.isArray(user.data.permissions)) {
        permissions = user.data.permissions;
      } else if (user.data.permissions && typeof user.data.permissions === 'object') {
        const permissionMap = user.data.permissions as Record<string, boolean>;
        permissions = Object.keys(permissionMap).filter(key => permissionMap[key] === true);
      }
      
      const processedData = {
        roles: roles,
        roleName: user.data.roleName || '',
        permissions: permissions, // Direct backend permissions
      };
      
      setCachedUserData(processedData);
      localStorage.setItem('cachedUserData', JSON.stringify(processedData));
      setHasInitialized(true);
    }
  }, [user?.data]);

  // Load from cache on mount
  useEffect(() => {
    const cached = localStorage.getItem('cachedUserData');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed?.permissions) {
          setCachedUserData(parsed);
          setHasInitialized(true);
        }
      } catch {
        localStorage.removeItem('cachedUserData');
      }
    }
  }, []);

  // Use current user data or fallback to cached data
  const effectiveUserData = user?.data || cachedUserData;

  // Get user permissions DIRECTLY from backend
  const userDirectPermissions = useMemo(() => {
    const rawPermissions = effectiveUserData?.permissions;

    if (Array.isArray(rawPermissions)) {
      return rawPermissions;
    }

    if (rawPermissions && typeof rawPermissions === 'object') {
      const permissionMap = rawPermissions as Record<string, boolean>;
      return Object.keys(permissionMap).filter((key) => permissionMap[key] === true);
    }

    return [];
  }, [effectiveUserData?.permissions]);

  // Get user roles (already extracted as strings)
  const userRoles = useMemo(() => {
    const roles = effectiveUserData?.roles || [];
    // Filter out any non-string values just to be safe
    const stringRoles = roles.filter((role): role is string => 
      typeof role === 'string' && role.trim() !== ''
    );
    // Use a Set to remove duplicates
    return Array.from(new Set(stringRoles));
  }, [effectiveUserData?.roles]);

  const userRoleName = useMemo(() => {
    return effectiveUserData?.roleName || '';
  }, [effectiveUserData?.roleName]);

  // Check if user has ANY of the required permissions - DIRECT MATCH from backend
  const hasAnyOfPermissions = useMemo(() => {
    return (requiredPermissions: (PermissionKeys | string)[]) => {
      if (!requiredPermissions || requiredPermissions.length === 0) {
        return true;
      }

      // Super admin check (if backend sends '*' or 'super_admin' role)
      if (userRoles.includes('super_admin') || userDirectPermissions.includes('*')) {
        return true;
      }

      // DIRECT PERMISSION MATCH - Check if any required permission exists in user's permissions
      return requiredPermissions.some(permission =>
        userDirectPermissions.includes(permission)
      );
    };
  }, [userDirectPermissions, userRoles]);

  // Check if user has ALL required permissions - DIRECT MATCH from backend
  const hasAllPermissions = useMemo(() => {
    return (requiredPermissions: (PermissionKeys | string)[]) => {
      if (!requiredPermissions || requiredPermissions.length === 0) {
        return true;
      }

      if (userRoles.includes('super_admin') || userDirectPermissions.includes('*')) {
        return true;
      }

      // DIRECT PERMISSION MATCH - Check if all required permissions exist in user's permissions
      return requiredPermissions.every(permission =>
        userDirectPermissions.includes(permission)
      );
    };
  }, [userDirectPermissions, userRoles]);

  // Check if user has a specific role
  const hasRole = useMemo(() => {
    return (requiredRoles: string[]) => {
      if (!requiredRoles || requiredRoles.length === 0) return true;
      return requiredRoles.some(role => userRoles.includes(role));
    };
  }, [userRoles]);

  // Check if user is super admin
  const isSuperAdmin = useMemo(() => {
    return userRoles.includes('super_admin') || userDirectPermissions.includes('*');
  }, [userRoles, userDirectPermissions]);

  const isLoading = !user?.data && !cachedUserData;

  return {
    hasAnyOfPermissions,
    hasAllPermissions,
    hasRole,
    isSuperAdmin,
    userPermissionKeys: userDirectPermissions,
    userRoles,
    userRoleName,
    isLoading,
    isError: false,
    hasCachedData: !!cachedUserData,
    hasInitialized
  };
};