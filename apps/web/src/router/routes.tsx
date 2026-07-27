// routes.tsx
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useState, Suspense, useEffect, type ElementType } from "react";
import { useUser } from "../atoms/userAtom";
import { useTheme } from "../theme/AppThemeProvider";
import { lazyPreload, preloadAllChunks } from "../utils/lazyload";
import Skeletons from "../components/common/Skeleton";
import Navbaar from "../section/Navbaar";

// ✅ Lazy imports with preload
const Sidebar = lazyPreload(() => import("../section/sidebar"), "Sidebar");

// ✅ All pages with lazy preload
const pages = {
  login: lazyPreload(() => import("../components/LoginView"), "Login"),
  overview: lazyPreload(() => import("../components/dashboard/OverviewTab"), "overview"),
};

// ✅ Preload all chunks when app loads
const allImports = Object.values(pages).reduce((acc, page) => {
  if (page && (page as any).preload) {
    acc[(page as any).name] = (page as any).preload;
  }
  return acc;
}, {} as Record<string, () => Promise<any>>);

// ✅ Preload in background
if (typeof window !== 'undefined') {
  setTimeout(() => {
    preloadAllChunks(allImports);
  }, 1000);
}

// ✅ Protected Route
const ProtectedRoute = () => {
  const { user, isLoading } = useUser();
  if (isLoading) return <Skeletons.Page />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

// ✅ Login Route
const LoginRoute = () => {
  const { user } = useUser();
  return user ? <Navigate to="/dashboard/overview" replace /> : <Page component={pages.login} type="form" />;
};

type DashboardLayoutProps = {
  toggleMobileSidebar: () => void;
  isMobileSidebarOpen: boolean;
  children?: React.ReactNode;
};

// ✅ Dashboard Layout - FIXED to render Outlet
const DashboardLayout = ({ toggleMobileSidebar, isMobileSidebarOpen }: DashboardLayoutProps) => {
  const { mode } = useTheme?.() || { mode: 'light' };
  const isDark = mode === 'dark';

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
      }}
      className={`transition-colors duration-300 ${isDark ? 'bg-slate-950/70' : 'bg-gray-50'}`}
    >
      <Suspense fallback={<div style={{ width: '260px', flexShrink: 0, height: '100vh' }} aria-busy="true" />}>
        <Sidebar
          isMobileOpen={isMobileSidebarOpen}
          toggleMobileSidebar={toggleMobileSidebar}
          useUiSidebar={true}
        />
      </Suspense>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minWidth: 0,
          width: 0,
        }}
      >
        <Suspense fallback={<div style={{ height: '56px', width: '100%', flexShrink: 0 }} aria-busy="true" />}>
          <Navbaar toggleMobileSidebar={toggleMobileSidebar} />
        </Suspense>
        <main
     
     style={{
            flex: 1,
            overflow: 'auto',
            padding: '20px',
            width: '100%',
          }}
          className="transition-colors duration-300"
        >
          <Suspense fallback={<Skeletons.Page />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

type PageType = "form" | "list" | "table" | "dashboard" | "page";
type PageComponent = ElementType;

// ✅ Page component with Suspense
const Page = ({ component: Component, type = "page", showSkeleton = true }: { 
  component: PageComponent; 
  type?: PageType; 
  showSkeleton?: boolean;
}) => {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        preloadAllChunks(allImports);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const getSkeleton = () => {
    if (!showSkeleton) return null;
    
    switch (type) {
      case "form": return <Skeletons.Form />;
      case "list": return <Skeletons.List />;
      case "table": return <Skeletons.Table />;
      case "dashboard": return <Skeletons.Dashboard />;
      default: return <Skeletons.Page />;
    }
  };

  return (
    <Suspense fallback={getSkeleton()}>
      <Component />
    </Suspense>
  );
};

export default function Routers() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const toggleMobileSidebar = () => setIsMobileSidebarOpen((prev) => !prev);

  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={
          <DashboardLayout 
            toggleMobileSidebar={toggleMobileSidebar} 
            isMobileSidebarOpen={isMobileSidebarOpen} 
          />
        }>
          <Route path="overview" element={<Page component={pages.overview} />} />
          {/* Add more dashboard routes here */}
          <Route index element={<Navigate to="/dashboard/overview" replace />} />
        </Route>
      </Route>

      {/* Catch all - redirect to dashboard or login */}
      <Route path="*" element={<Navigate to="/dashboard/overview" replace />} />
    </Routes>
  );
}