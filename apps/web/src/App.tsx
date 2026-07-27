import { Suspense } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import Routers from "./router/routes";
import { useTheme } from "./theme/AppThemeProvider";
import { UserProvider } from "./context/userProvider";

function AppContent() {
  const { mode } = useTheme();
  const isDark = mode === "dark";

  const location = useLocation();
  const isLogin = location.pathname.startsWith("/login");

  return (
    <div
      className={`${isDark ? "isDark" : ""} ${
        isDark && !isLogin ? "bg-slate-950/70" : ""
      } w-full max-w-full`}
      style={{ boxSizing: "border-box" }}
    >
      <UserProvider>
        <Suspense
          fallback={
            <div className="min-h-screen" aria-busy="true" />
          }
        >
          <Routers />
        </Suspense>
      </UserProvider>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;