import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import UiSidebar from '../components/ui/dashboard-with-collapsible-sidebar';
import { SidebarHeader, SidebarNav } from "../layouts/sidebar-section";
import { usePermissionsCheck } from "../hooks/usePermissionMatch";
import { FiLoader } from "react-icons/fi";
import { throttle } from "../utils/performance";
import type { FilteredModule, FilteredSidebarLink, Module, SidebarLink, SubLink } from "../types/sidebar";
import { modules } from "../router/module";

interface SidebarProps {
  isMobileOpen: boolean;
  toggleMobileSidebar: () => void;
  useUiSidebar?: boolean;
}
const Sidebar = ({ isMobileOpen, toggleMobileSidebar, useUiSidebar = false }: SidebarProps) => {
  const shouldReduceMotion = useReducedMotion();
  const transition = { duration: 0.15, ease: 'easeOut' as const };
  const [expandedLink, setExpandedLink] = useState<string | null>(null);
  const [expandedSubLink, setExpandedSubLink] = useState<string | null>(null);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();
  const {
    hasAnyOfPermissions,
    isSuperAdmin,
    isLoading,
    hasCachedData,
    userPermissionKeys,
    hasInitialized
  } = usePermissionsCheck();

  const filteredModules = useMemo((): FilteredModule[] => {
    if (isLoading && !hasCachedData) {
      return [];
    }

    const result = (modules as Module[])
      .map((module: Module): FilteredModule | null => {
        let hasModuleAccess = false;

        if (isSuperAdmin) {
          hasModuleAccess = true;
        } else if (!module.permissions || module.permissions.length === 0) {
          hasModuleAccess = true;
        } else {
          hasModuleAccess = hasAnyOfPermissions(module.permissions);
        }
        if (!hasModuleAccess) {
          return null;
        }
        const filteredLinks: FilteredSidebarLink[] = module.links
          .map((link: SidebarLink): FilteredSidebarLink | null => {
            let linkAccess = false;

            if (isSuperAdmin) {
              linkAccess = true;
            } else if (!link.permissions || link.permissions.length === 0) {
              linkAccess = true;
            } else {
              linkAccess = hasAnyOfPermissions(link.permissions);
            }

            if (!linkAccess) {
              return null;
            }
            // Filter sub-links
            let filteredSubLinks: SubLink[] | undefined = undefined;
            if (link.subLinks && link.subLinks.length > 0) {
              filteredSubLinks = link.subLinks
                .map((subLink: SubLink): SubLink | null => {
                  let subLinkAccess = false;

                  if (isSuperAdmin) {
                    subLinkAccess = true;
                  } else if (!subLink.permissions || subLink.permissions.length === 0) {
                    subLinkAccess = true;
                  } else {
                    subLinkAccess = hasAnyOfPermissions(subLink.permissions);
                  }

                  console.log(`    📎 SubLink "${subLink.label}":`, {
                    requiredPermissions: subLink.permissions,
                    hasAccess: subLinkAccess
                  });

                  return subLinkAccess ? subLink : null;
                })
                .filter((subLink): subLink is SubLink => subLink !== null);
            }

            if (link.subLinks && link.subLinks.length > 0 && (!filteredSubLinks || filteredSubLinks.length === 0)) {
              return null;
            }

            const filteredLink: FilteredSidebarLink = {
              to: link.to,
              label: link.label,
              icon: link.icon,
              permissions: link.permissions,
              ...(filteredSubLinks && filteredSubLinks.length > 0 ? { subLinks: filteredSubLinks } : {})
            };

            return filteredLink;
          })
          .filter((link): link is FilteredSidebarLink => link !== null);        
        if (filteredLinks.length === 0) {
          return null;
        }

        return {
          moduleName: module.moduleName,
          permissions: module.permissions,
          links: filteredLinks
        };
      })
      .filter((module): module is FilteredModule => module !== null);
    
    return result;
  }, [isSuperAdmin, hasAnyOfPermissions, isLoading, hasCachedData, userPermissionKeys, modules]);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    const throttledCheckIsMobile = throttle(checkIsMobile, 160);

    checkIsMobile();
    window.addEventListener('resize', throttledCheckIsMobile);

    return () => window.removeEventListener('resize', throttledCheckIsMobile);
  }, []);

  useEffect(() => {
    const currentPath = location.pathname;

    for (const module of filteredModules) {
      for (const link of module.links) {
        if (currentPath === link.to || currentPath.startsWith(link.to + '/')) {
          setExpandedLink(link.to);
          return;
        }

        if (link.subLinks) {
          for (const subLink of link.subLinks) {
            if (currentPath === subLink.to || currentPath.startsWith(subLink.to + '/')) {
              setExpandedLink(link.to);
              return;
            }
          }
        }
      }
    }

    setExpandedLink(null);
  }, [location.pathname, filteredModules]);

  const toggleSidebar = (): void => {
    setIsSidebarExpanded(prev => !prev);
    if (isSidebarExpanded) {
      setExpandedLink(null);
      setExpandedSubLink(null);
    }
  };

  const toggleLink = (to: string): void => {
    if (expandedLink === to) {
      setExpandedLink(null);
    } else {
      setExpandedLink(to);
    }
    setExpandedSubLink(null);
  };

  const toggleSubLink = (to: string): void => {
    if (expandedSubLink === to) {
      setExpandedSubLink(null);
    } else {
      setExpandedSubLink(to);
    }
  };

  const sidebarWidth = useMemo(() => {
    if (isMobile) {
      return '260px';
    }
    return isSidebarExpanded ? '260px' : '72px';
  }, [isMobile, isSidebarExpanded]);

  if (useUiSidebar) {
    return <UiSidebar isMobileOpen={isMobileOpen} toggleMobileSidebar={toggleMobileSidebar} />;
  }

  const handleLinkClick = () => {
    if (isMobile) {
      toggleMobileSidebar();
    }
  };

  return (
    <>
      <AnimatePresence>
        {isMobile && isMobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            onClick={toggleMobileSidebar}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={shouldReduceMotion ? {} : { opacity: 1 }}
            exit={shouldReduceMotion ? {} : { opacity: 0 }}
            transition={transition}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col border-r shadow-md transition-[transform,background-color,border-color,color] duration-150 ease-in-out lg:sticky ${
          isMobile ? 'overflow-y-auto' : 'overflow-hidden'
        } overflow-x-hidden ${
          isMobile ? (isMobileOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'
        } ${
          'bg-white text-gray-900 border-gray-200 dark:bg-slate-950/70 dark:text-gray-100 dark:border-gray-800'
        }`}
        style={{ width: sidebarWidth }}
        initial={shouldReduceMotion ? false : { opacity: 0, x: -24 }}
        animate={shouldReduceMotion ? {} : { opacity: 1, x: 0 }}
        transition={transition}
      >
        <SidebarHeader
          isSidebarExpanded={isSidebarExpanded}
          isMobile={isMobile}
          toggleMobileSidebar={toggleMobileSidebar}
          toggleSidebar={toggleSidebar}
        />

        {isLoading && !hasCachedData ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <FiLoader className="mx-auto mb-2 h-5 w-5 animate-spin text-gray-400" />
              <p className="text-xs font-medium text-gray-500">Loading...</p>
            </div>
          </div>
        ) : filteredModules.length === 0 && hasInitialized ? (
          <div className="flex flex-1 items-center justify-center px-4">
            <div className="text-center">
              <p className="text-sm text-gray-500">No modules available</p>
              <p className="text-xs text-gray-400 mt-1">
                You don't have permission to access any modules
              </p>
            </div>
          </div>
        ) : (
          <SidebarNav
            modules={filteredModules}
            isSidebarExpanded={isSidebarExpanded}
            expandedLink={expandedLink}
            expandedSubLink={expandedSubLink}
            toggleLink={toggleLink}
            toggleSubLink={toggleSubLink}
            handleLinkClick={handleLinkClick}
            currentPath={location.pathname}
          />
        )}
      </motion.aside>
    </>
  );
};

export default Sidebar;