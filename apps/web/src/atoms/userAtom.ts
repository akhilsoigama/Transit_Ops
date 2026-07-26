// src/lib/auth.ts
import { useAtomValue, useSetAtom } from "jotai";
import useSWR from "swr";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { type User,type UserData as AppUserData, isDriver, isFinancialAnalyst, isFleetManager, isSafetyOfficer, isSuperAdmin,  } from "../types/user";
import {
  userAtom,
  userIdAtom,
  isAuthenticatedAtom,
  userPermissionsAtom,
} from "../atoms/user.atoms";
import { endpoints, fetcher } from "../utils/axios";
import { apiRequest } from "../utils/api";
export { userAtom, userIdAtom, isAuthenticatedAtom, userPermissionsAtom };

export const useUser = () => {
  const user = useAtomValue(userAtom);
  const setUser = useSetAtom(userAtom);
  const navigate = useNavigate();
  const location = useLocation();
  const shouldFetchProfile = !location.pathname.startsWith('/login');
  const [isHydratingUser] = useState(true);

  type ProfileResponse = { data?: AppUserData | User } | AppUserData | User;

  const { data, error, isLoading, mutate } = useSWR<ProfileResponse>(
    shouldFetchProfile ? endpoints.auth.me : null,
    fetcher,
    {
    revalidateOnMount: true,
    revalidateOnReconnect: true,
    dedupingInterval: 5000,
    onErrorRetry: (error, _key, _config, revalidate, context) => {
      const status = (error as { response?: { status?: number } })?.response?.status;

      if (status === 401) {
        return;
      }

      if (context.retryCount >= 2) {
        return;
      }

      setTimeout(() => {
        revalidate({ retryCount: context.retryCount + 1 });
      }, 1500);
    },
  });

  useEffect(() => {
    if (!data) return;

    const rawUser: AppUserData =
      typeof data === "object" && data !== null && "data" in data && data.data
        ? (data.data as AppUserData)
        : (data as AppUserData);

    const normalizedPermissions = Array.isArray(rawUser.permissions)
      ? rawUser.permissions
      : rawUser.permissions && typeof rawUser.permissions === "object"
        ? Object.entries(rawUser.permissions)
            .filter(([, isAllowed]) => Boolean(isAllowed))
            .map(([permissionKey]) => permissionKey)
        : undefined;

    if (!rawUser?.id && !rawUser?.fullName) return;

    const toNumberOrNull = (value: unknown): number | null | undefined => {
      if (value === null) return null;
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) {
        return Number(value);
      }
      return undefined;
    };

    const rawUserRecord = rawUser as unknown as Record<string, unknown>;
    const normalizedFinancial_Analystid = toNumberOrNull(rawUser.Financial_Analystid ?? rawUserRecord.Financial_Analyst_id);
    const normalizedSafety_Officerid = toNumberOrNull(rawUser.Safety_Officerid ?? rawUserRecord.Safety_Officer_id);
    const normalizedDriverid = toNumberOrNull(rawUser.Driverid ?? rawUserRecord.Driver_id);
    const normalizedFleet_Managerid = toNumberOrNull(rawUser.Fleet_Managerid ?? rawUserRecord.Fleet_Manager_id);

    const finalUser: User = {
      id: rawUser.id,
      email: rawUser.email || "",
      fullName: rawUser.fullName || "User",
      userType: rawUser.userType || "Driver",
      authType: rawUser.authType || rawUser.userType || "jwt",
      mobile: rawUser.mobile,
      Financial_Analystid: normalizedFinancial_Analystid ?? rawUser.Financial_Analystid,
      Safety_Officerid: normalizedSafety_Officerid?? rawUser.Safety_Officerid,
      Driverid: normalizedDriverid ?? rawUser.Driverid,
      Fleet_Managerid : normalizedFleet_Managerid ?? rawUser.Fleet_Managerid,
      isActive: rawUser.isActive ?? true,
      fleet_manager: rawUser.fleet_manager,
      driver: rawUser.driver,
      safety_officer: rawUser.safety_officer,
      financial_analyst: rawUser.financial_analyst,
      createdAt: typeof rawUser.createdAt === "string" ? rawUser.createdAt : undefined,
      updatedAt: typeof rawUser.updatedAt === "string" ? rawUser.updatedAt : undefined,
      roles: rawUser.roles,
      permissions: normalizedPermissions,
      roleName: rawUser.roleName,
      data: rawUser,
    };

    setUser(finalUser);
  }, [data, setUser]);

  useEffect(() => {
    if (!error) {
      return;
    }

    const status = (error as { response?: { status?: number } })?.response?.status;

    if (status === 401) {
      localStorage.removeItem('cachedUserData');
      localStorage.removeItem('lms:user');
      setUser(null);

      if (!location.pathname.startsWith('/login')) {
        toast.error("Session expired. Redirecting to login...");
        navigate("/login", { replace: true });
      }
    }
  }, [error, setUser, navigate, location.pathname]);

  const logout = async () => {
  try {
    await apiRequest(endpoints.auth.logout, {
      method: "POST",
    });
  } catch {
    // Ignore API error and continue local logout
  }

  localStorage.removeItem("cachedUserData");
  localStorage.removeItem("lms:user");
  localStorage.removeItem("lms:authToken");
  localStorage.removeItem("authToken");
  localStorage.removeItem("token");

  setUser(null);
  mutate(undefined, false);
  navigate("/login", { replace: true });

  toast.success("Logged out successfully");
};

  return {
    user,
    setUser,
    logout,
    isLoading: (isLoading || isHydratingUser) && !user,
    isError: !!error,
    refreshUser: mutate,

    isSuperAdmin: isSuperAdmin(user),
    isFleetManager: isFleetManager(user),
    isFinancialAnalyst: isFinancialAnalyst(user),
    isSafetyOfficer: isSafetyOfficer(user),
    isDriver : isDriver(user),
  };
};