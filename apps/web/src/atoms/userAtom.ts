// src/lib/auth.ts
import { useAtomValue, useSetAtom } from "jotai";
import useSWR from "swr";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  type User,
  type UserData as AppUserData,
  isDriver,
  isFinancialAnalyst,
  isFleetManager,
  isSafetyOfficer,
  isSuperAdmin,
} from "../types/user";
import {
  userAtom,
  userIdAtom,
  isAuthenticatedAtom,
  userPermissionsAtom,
} from "../atoms/user.atoms";
import api, { endpoints, fetcher } from "../utils/axios";

export { userAtom, userIdAtom, isAuthenticatedAtom, userPermissionsAtom };

// This is the ONLY useUser hook in the app. Do not duplicate it in
// atoms/userAtom.ts — a second hook of the same name reading/writing
// the same atom independently was previously causing state to be
// clobbered between the Login screen and the rest of the app. If you
// need the raw atoms elsewhere, import them directly from
// atoms/user.atoms, not through a second useUser wrapper.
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
    },
  );

  useEffect(() => {
    if (!data) return;

    const rawUser: AppUserData =
      typeof data === "object" && data !== null && "data" in data && data.data
        ? (data.data as AppUserData)
        : (data as AppUserData);

    if (!rawUser?.id && !rawUser?.fullName) return;

    const finalUser: User = {
      id: rawUser.id,
     
      createdAt: typeof rawUser.createdAt === "string" ? rawUser.createdAt : undefined,
      updatedAt: typeof rawUser.updatedAt === "string" ? rawUser.updatedAt : undefined,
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
      localStorage.removeItem('lms:authToken');
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      localStorage.removeItem('transitops:authToken');
      localStorage.removeItem('transit_token');
      localStorage.removeItem('transit_user');
      setUser(null);

      if (!location.pathname.startsWith('/login')) {
        toast.error("Session expired. Redirecting to login...");
        navigate("/login", { replace: true });
      }
    }
  }, [error, setUser, navigate, location.pathname]);

  const logout = async () => {
    try {
      await api.post(endpoints.auth.logout);
    } catch {
      // Ignore API error and continue local logout
    }

    localStorage.removeItem("cachedUserData");
    localStorage.removeItem("lms:user");
    localStorage.removeItem("lms:authToken");
    localStorage.removeItem("authToken");
    localStorage.removeItem("token");
    localStorage.removeItem("transitops:authToken");
    localStorage.removeItem("transit_token");
    localStorage.removeItem("transit_user");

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
    isDriver: isDriver(user),
  };
};