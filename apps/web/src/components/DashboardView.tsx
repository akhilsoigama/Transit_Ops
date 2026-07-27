import React, { useState, useEffect } from 'react';

import { Sidebar, isTabAllowed } from './dashboard/Sidebar';
import { Header } from './dashboard/Header';
import { VehiclesTab } from './dashboard/VehiclesTab';
import { TripsTab } from './dashboard/TripsTab';
import { MaintenanceTab } from './dashboard/MaintenanceTab';
import { ExpensesTab } from './dashboard/ExpensesTab';
import { ReportsTab } from './dashboard/ReportsTab';
import { SettingsTab as DashboardSettingsTab } from './dashboard/SettingsTab';
import { FleetManagerSection } from './dashboard/FleetManagerSection';
import type { User,UserDriverData,Trip,MaintenanceLog,Expense } from '../types/user';
import OverviewTab from './dashboard/OverviewTab';
import { DriversNewEditForm } from '../section/driver-management/driver-new-edit-form';

interface DashboardViewProps {
  user: User;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

type TabType = 'dashboard' | 'fleet' | 'drivers' | 'trips' | 'maintenance' | 'expenses' | 'analytics' | 'settings' | 'fleet-registry';

export const DashboardView: React.FC<DashboardViewProps> = ({ user, theme, onToggleTheme }) => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [drivers, setDrivers] = useState<UserDriverData[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceLog[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const refreshData = async () => {


  useEffect(() => {
    refreshData();
  }, [activeTab]);

  // Ensure user is redirected to a tab they are allowed to see if the active tab is restricted
  useEffect(() => {
    if (!isTabAllowed(activeTab, user.role)) {
      setActiveTab('dashboard');
    }
  }, [user.role, activeTab]);

  

  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <OverviewTab/>
        );
      case 'fleet':
        return (
          <VehiclesTab
            vehicles={[]}
            userRole={user.role}
            onUpdate={refreshData}
          />
        );
      case 'fleet-registry':
        return (
          <FleetManagerSection
            vehicles={[]}
            userRole={user.role}
            onUpdate={refreshData}
          />
        );
      case 'drivers':
        return (
          <DriversNewEditForm 
            drivers={drivers} 
            userRole={user.role}
            onUpdate={refreshData} 
          />
        );
      case 'trips':
        return (
          <TripsTab
            trips={trips}
            vehicles={[]}
            drivers={drivers}
            userRole={user.role}
            onUpdate={refreshData}
          />
        );
      case 'maintenance':
        return (
          <MaintenanceTab
            maintenance={maintenance}
            vehicles={[]}
            userRole={user.role}
            onUpdate={refreshData}
          />
        );
      case 'expenses':
        return (
          <ExpensesTab 
            expenses={expenses} 
            vehicles={[]} 
            userRole={user.role}
            onUpdate={refreshData}
          />
        );
      case 'analytics':
        return (
          <ReportsTab
            vehicles={[]}
          />
        );
      case 'settings':
        return (
          <DashboardSettingsTab 
            user={user}
            onUpdate={refreshData} 
          />
        );
      default:
        return <div>Tab not found</div>;
    }
  };

  const getBreadcrumbTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return 'Overview Dashboard';
      case 'fleet': return 'Fleet Registry';
      case 'fleet-registry': return 'Fleet Managers';
      case 'drivers': return 'Driver Profiles';
      case 'trips': return 'Trip Dispatcher';
      case 'maintenance': return 'Maintenance Shop';
      case 'expenses': return 'Fuel & Expenses';
      case 'analytics': return 'Reports & Analytics';
      case 'settings': return 'Settings & RBAC';
      default: return tab;
    }
  };

  return (
    <div className="flex h-screen bg-app-theme overflow-hidden font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => setActiveTab(tab as TabType)}
        user={user}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header activeTab={activeTab} user={user} theme={theme} onToggleTheme={onToggleTheme} />

        <div className="flex-1 overflow-y-auto p-5 md:p-8 relative bg-app-theme space-y-6">
          {/* Page Title & Breadcrumbs header */}
          <div className="flex items-center gap-2.5 shrink-0 border-b border-theme/60 pb-3.5">
            <span className="text-secondary text-xs font-extrabold tracking-wider">TransitOps</span>
            <span className="text-secondary/20 text-sm">/</span>
            <h1 className="text-sm font-extrabold text-primary tracking-widest font-sans uppercase">
              {getBreadcrumbTitle(activeTab)}
            </h1>
          </div>

          <div>
            {renderActiveTab()}
          </div>
        </div>
      </div>
    </div>
  );
};
