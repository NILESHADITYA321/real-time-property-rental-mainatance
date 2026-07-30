import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { RoleSwitcher } from './components/RoleSwitcher.js';
import { Header } from './components/Header.js';
import { Toast } from './components/Toast.js';
import { NotificationsDrawer } from './components/NotificationsDrawer.js';
import { AuthModal } from './components/AuthModal.js';

import { TenantDashboard } from './components/Dashboard/TenantDashboard.js';
import { OwnerDashboard } from './components/Dashboard/OwnerDashboard.js';
import { StaffDashboard } from './components/Dashboard/StaffDashboard.js';
import { AdminDashboard } from './components/Dashboard/AdminDashboard.js';

import { MaintenanceHub } from './components/Maintenance/MaintenanceHub.js';
import { CreateMaintenanceModal } from './components/Maintenance/CreateMaintenanceModal.js';
import { AmenityCenter } from './components/Amenities/AmenityCenter.js';
import { PropertiesView } from './components/Properties/PropertiesView.js';
import { PropertyModal } from './components/Properties/PropertyModal.js';
import { UsersView } from './components/Users/UsersView.js';
import { ReportsView } from './components/Reports/ReportsView.js';

function MainApp() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCreateMaintenanceOpen, setIsCreateMaintenanceOpen] = useState(false);
  const [isCreatePropertyOpen, setIsCreatePropertyOpen] = useState(false);

  const renderDashboard = () => {
    switch (currentUser?.role) {
      case 'owner':
        return (
          <OwnerDashboard
            onNavigateToTab={setActiveTab}
            onOpenCreateProperty={() => setIsCreatePropertyOpen(true)}
          />
        );
      case 'staff':
        return <StaffDashboard />;
      case 'admin':
        return <AdminDashboard onNavigateToTab={setActiveTab} />;
      default:
        return (
          <TenantDashboard
            onOpenCreateMaintenance={() => setIsCreateMaintenanceOpen(true)}
            onNavigateToTab={setActiveTab}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased">
      {/* Real-Time Demo Role Switcher Toolbar */}
      <RoleSwitcher />

      {/* Main App Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNotifications={() => setIsNotifOpen(true)}
        onOpenAuthModal={() => setIsAuthOpen(true)}
      />

      {/* Real-time Toast Notifications */}
      <Toast />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'maintenance' && <MaintenanceHub />}
        {activeTab === 'amenities' && <AmenityCenter />}
        {activeTab === 'properties' && <PropertiesView />}
        {activeTab === 'users' && <UsersView />}
        {activeTab === 'reports' && <ReportsView />}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500 dark:text-slate-400">
          <p>© 2026 PropPulse Platform • Real-Time Property Rental, Maintenance & Amenity Management</p>
        </div>
      </footer>

      {/* Global Modals & Drawers */}
      <NotificationsDrawer
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <CreateMaintenanceModal
        isOpen={isCreateMaintenanceOpen}
        onClose={() => setIsCreateMaintenanceOpen(false)}
        onSuccess={() => setActiveTab('maintenance')}
      />

      <PropertyModal
        property={null}
        isOpen={isCreatePropertyOpen}
        onClose={() => setIsCreatePropertyOpen(false)}
        onSuccess={() => setActiveTab('properties')}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
