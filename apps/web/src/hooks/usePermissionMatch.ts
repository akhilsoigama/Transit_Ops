import { useMemo, useState, useEffect } from 'react';
import { useUser } from '../atoms/userAtom';
import type { PermissionKey } from '../utils/permission';

type CachedUserData = {
  roles?: string[];
  roleName?: string;
  permissions?: string[] | Record<string, boolean>;
};

export const usePermissionsCheck = () => {
  const { user } = useUser();
  const [cachedUserData, setCachedUserData] = useState<CachedUserData | null>(null);

  // Clear old cached data first
  useEffect(() => {
    const clearOldCache = () => {
      const cached = localStorage.getItem('cachedUserData');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed?.roles && parsed.roles.length > 5) {
            localStorage.removeItem('cachedUserData');
            setCachedUserData(null);
          }
        } catch {
          localStorage.removeItem('cachedUserData');
        }
      }
    };
    clearOldCache();
  }, []);

  useEffect(() => {
    if (user?.data) {
      if (user.data.roles && Array.isArray(user.data.roles)) {
        setCachedUserData(user.data);
        localStorage.setItem('cachedUserData', JSON.stringify(user.data));
      }
    }
  }, [user?.data]);

  useEffect(() => {
    const cached = localStorage.getItem('cachedUserData');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed?.roles && parsed.roles.length <= 10) {
          setCachedUserData(parsed);
        } else {
          localStorage.removeItem('cachedUserData');
        }
      } catch {
        localStorage.removeItem('cachedUserData');
      }
    }
  }, []);

  // Use current user data or fallback to cached data
  const effectiveUserData = user?.data || cachedUserData;

  // Ensure we get ALL permissions including role-based ones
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

  const userRoles = useMemo(() => {
    const roles = effectiveUserData?.roles || [];
    const uniqueRoles = Array.from(new Set(roles)).filter(
      role => role && typeof role === 'string' && role.trim() !== ''
    );
    return uniqueRoles;
  }, [effectiveUserData?.roles]);

  const userRoleName = useMemo(() => {
    return effectiveUserData?.roleName || '';
  }, [effectiveUserData?.roleName]);

  const hasAnyOfPermissions = useMemo(() => {
    return (requiredPermissions: (PermissionKey | string)[]) => {
      if (!requiredPermissions || requiredPermissions.length === 0) {
        return true;
      }

      if (userRoles.includes('super_admin') || userDirectPermissions.includes('*')) {
        return true;
      }

      return requiredPermissions.some(permission =>
        userDirectPermissions.includes(permission)
      );
    };
  }, [userDirectPermissions, userRoles]);

  const hasAllPermissions = useMemo(() => {
    return (requiredPermissions: (PermissionKey | string)[]) => {
      if (!requiredPermissions || requiredPermissions.length === 0) {
        return true;
      }

      if (userRoles.includes('super_admin') || userDirectPermissions.includes('*')) {
        return true;
      }

      return requiredPermissions.every(permission =>
        userDirectPermissions.includes(permission)
      );
    };
  }, [userDirectPermissions, userRoles]);

  const hasRole = useMemo(() => {
    return (requiredRoles: string[]) => {
      if (!requiredRoles || requiredRoles.length === 0) return true;
      return requiredRoles.some(role => userRoles.includes(role));
    };
  }, [userRoles]);

  const isSuperAdmin = useMemo(() => {
    return userRoles.includes('super_admin') || userDirectPermissions.includes('*');
  }, [userRoles, userDirectPermissions]);

  const isFleet_manager = useMemo(() => {
    return userRoles.includes('Fleet_Manager') || userRoleName === 'Fleet Manager';
  }, [userRoles, userRoleName]);

  const isDriver = useMemo(() => {
    return userRoles.includes('Driver') || userRoleName === 'Driver';
  }, [userRoles, userRoleName]);

  const isSafety_Officer = useMemo(() => {
    return userRoles.includes('Safety_Officer') || userRoleName === 'Safety Officer';
  }, [userRoles, userRoleName]);

  const Financial_Analyst = useMemo(() => {
    return userRoles.includes('Financial_Analyst') || userRoleName === 'Financial Analyst';
  }, [userRoles, userRoleName]);

  const isLoading = !user?.data && !cachedUserData;

  return {
    hasAnyOfPermissions,
    hasAllPermissions,
    hasRole,
    isSuperAdmin,
    isFleet_manager,
    isDriver,
    isSafety_Officer,
    Financial_Analyst,
    userPermissionKeys: userDirectPermissions,
    userRoles,
    userRoleName,
    isLoading,
    isError: false,
    hasCachedData: !!cachedUserData
  };
};
