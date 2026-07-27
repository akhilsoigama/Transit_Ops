import axios, { type AxiosRequestConfig } from "axios";
import { toast } from "sonner";

export const getWithCache = async <T = unknown>(
  args: string | [string, AxiosRequestConfig],
): Promise<T> => {
  const [url, config] = Array.isArray(args) ? args : [args];

  try {
    const res = await axiosInstance.get<T>(url, config);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// Base URL
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_BACKEND_URL is not configured");
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
  timeout: 10000,
});

axiosInstance.interceptors.request.use((config) => {
  const excludeAuthPaths = ['/login', '/logout', '/translate', '/api/contact'];
  const isExcludedPath = excludeAuthPaths.some(path => config.url?.includes(path));

  // NOTE: auth is cookie-based (see CookieAuthMiddleware on the backend,
  // which reads the httpOnly cookie and sets the Authorization header
  // server-side). This localStorage lookup is legacy/dead weight now —
  // no code path ever writes a real token to these keys anymore since
  // the backend never returns one in the JSON body. Left here as a
  // no-op fallback so nothing breaks if it's still referenced elsewhere,
  // but it's safe to delete once you've confirmed cookie auth works
  // end-to-end.
  if (typeof window !== 'undefined' && !isExcludedPath) {
    const authToken =
      window.localStorage.getItem('transitops:authToken') ||
      window.localStorage.getItem('authToken') ||
      window.localStorage.getItem('value');
    if (authToken) {
      config.headers = config.headers ?? {};
      if (!('Authorization' in config.headers) && !('authorization' in config.headers)) {
        config.headers.Authorization = `Bearer ${authToken}`;
      }
    }
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || "Something went wrong";

    if (status === 401) {
      if (!window.location.pathname.includes("/login")) {
        toast.error("Session expired. Logging you out...");
      }
    } else if (status === 403) {
      toast.error("Access denied");
    } else if (status >= 400) {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

export const fetcher = async <T = unknown>(
  args: string | [string, AxiosRequestConfig],
): Promise<T> => {
  return getWithCache<T>(args);
};

export const listFetcher = async <T = unknown>(
  args: string | [string, AxiosRequestConfig],
): Promise<T> => {
  const [url, config] = Array.isArray(args) ? args : [args];

  try {
    const res = await axiosInstance.get(url, config);
    const payload = (res.data.data || res.data) as T;
    return payload;
  } catch (error) {
    throw error;
  }
};

// API endpoints
export const endpoints = {
  auth: {
    me: "/api/v1/users/me",
    signIn: "/api/v1/auth/login",
    logout: "/logout",
    refresh: "/refresh",
  },
  permission: {
    getAll: "/api/v1/permissions",
  },
  contact: {
    send: "/api/contact",
  },
};

export default axiosInstance;