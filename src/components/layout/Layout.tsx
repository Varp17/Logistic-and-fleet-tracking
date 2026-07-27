import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setMobileOpen] = useState(false);

  // Auto-close mobile drawer on resize past md breakpoint
  const handleResize = useCallback(() => {
    if (window.innerWidth >= 768 && isMobileOpen) {
      setMobileOpen(false);
    }
  }, [isMobileOpen]);

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Breadcrumb path mapper
  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path.startsWith('/customer/book')) return ['Shipment Wizard', 'Intake Engine'];
    if (path.startsWith('/customer/track')) return ['Telemetry Map', 'Live GPS Tracking'];
    if (path.startsWith('/customer/shipments')) return ['Shipment Directory', 'My Shipments'];
    if (path.startsWith('/customer/invoices')) return ['Financial Ledger', 'Invoice Center'];
    if (path.startsWith('/customer')) return ['Command Center', 'Customer Overview'];

    if (path.startsWith('/fleet/vehicles')) return ['Operations Desk', 'Vehicle Roster'];
    if (path.startsWith('/fleet/drivers')) return ['Operations Desk', 'Driver Command'];
    if (path.startsWith('/fleet/tracking')) return ['Operations Desk', 'GPS Radar'];
    if (path.startsWith('/fleet/routes')) return ['Operations Desk', 'AI Route Optimizer'];
    if (path.startsWith('/fleet/maintenance')) return ['Fleet Care', 'Service Scheduler'];
    if (path.startsWith('/fleet/fuel')) return ['Fleet Care', 'Refuel Logs'];
    if (path.startsWith('/fleet/shipments')) return ['Operations Desk', 'All Active Shipments'];
    if (path.startsWith('/fleet')) return ['Command Center', 'Fleet Operations'];

    if (path.startsWith('/driver/inspection')) return ['Safety Desk', 'Pre-Trip Inspection'];
    if (path.startsWith('/driver/pod')) return ['Delivery Desk', 'Proof of Delivery'];
    if (path.startsWith('/driver/trip')) return ['Delivery Desk', 'Current Navigation Map'];
    if (path.startsWith('/driver')) return ['Command Center', 'Driver Desk'];

    if (path.startsWith('/warehouse')) return ['Terminal Operations', 'Loading Docks'];

    if (path.startsWith('/admin/analytics')) return ['Analytics Studio', 'Performance Indicators'];
    if (path.startsWith('/admin/audit')) return ['Governance System', 'Security Audit Trail'];
    if (path.startsWith('/admin/settings')) return ['Governance System', 'System Parameters'];
    if (path.startsWith('/admin/users')) return ['Governance System', 'User Roles'];
    if (path.startsWith('/admin')) return ['Command Center', 'Administration Control'];

    return ['Command Center', 'Overview'];
  };

  const [section, page] = getBreadcrumbs();

  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased flex">
      {/* Sidebar Component */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} isMobileOpen={isMobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <main className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:pl-20' : 'md:pl-64'}`} style={{ minWidth: 0 }}>
        <Header
          pageTitle={page}
          sectionTitle={section}
          isMobileOpen={isMobileOpen}
          setMobileOpen={setMobileOpen}
        />

        {/* Dynamic Page View */}
        <div className="flex-1 p-4 md:p-6" style={{ minWidth: 0 }}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;

