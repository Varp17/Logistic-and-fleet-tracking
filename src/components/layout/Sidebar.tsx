import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Truck, Users, Map, BarChart3,
  Settings, Bell, Wrench, Fuel, Building2, FileText,
  ClipboardCheck, LogOut, Route, Shield, Menu, X, Navigation
} from 'lucide-react';
import { useAuth, getRoleColor } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isMobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

interface NavItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  to: string;
  badge?: number;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const customerNav: NavSection[] = [
  {
    label: 'Operations', items: [
      { icon: FileText, label: 'Feature Guide', to: '/features' },
      { icon: LayoutDashboard, label: 'Dashboard', to: '/customer' },
      { icon: Package, label: 'Book Shipment', to: '/customer/book' },
      { icon: Navigation, label: 'Track Shipment', to: '/customer/track' },
      { icon: FileText, label: 'My Shipments', to: '/customer/shipments' },
      { icon: FileText, label: 'Invoices', to: '/customer/invoices' },
    ]
  },
  {
    label: 'Support', items: [
      { icon: Bell, label: 'Support Tickets', to: '/customer/tickets', badge: 1 },
    ]
  }
];

const fleetNav: NavSection[] = [
  {
    label: 'Operations', items: [
      { icon: FileText, label: 'Feature Guide', to: '/features' },
      { icon: LayoutDashboard, label: 'Dashboard', to: '/fleet' },
      { icon: Truck, label: 'Vehicles', to: '/fleet/vehicles' },
      { icon: Users, label: 'Drivers', to: '/fleet/drivers' },
      { icon: Route, label: 'Route Planning', to: '/fleet/routes' },
      { icon: Map, label: 'Live Tracking', to: '/fleet/tracking' },
    ]
  },
  {
    label: 'Maintenance', items: [
      { icon: Wrench, label: 'Maintenance Logs', to: '/fleet/maintenance' },
      { icon: Fuel, label: 'Fuel Entries', to: '/fleet/fuel' },
      { icon: Package, label: 'Shipments', to: '/fleet/shipments' },
    ]
  }
];

const driverNav: NavSection[] = [
  {
    label: 'Driver Desk', items: [
      { icon: FileText, label: 'Feature Guide', to: '/features' },
      { icon: LayoutDashboard, label: 'Dashboard', to: '/driver' },
      { icon: Map, label: 'Current Trip', to: '/driver/trip' },
      { icon: ClipboardCheck, label: 'Pre-Trip Inspection', to: '/driver/inspection' },
      { icon: Fuel, label: 'Log Fuel stop', to: '/driver/fuel' },
      { icon: Package, label: 'Proof of Delivery', to: '/driver/pod' },
    ]
  }
];

const warehouseNav: NavSection[] = [
  {
    label: 'Terminal Desk', items: [
      { icon: FileText, label: 'Feature Guide', to: '/features' },
      { icon: LayoutDashboard, label: 'Dashboard', to: '/warehouse' },
      { icon: Building2, label: 'Loading Docks', to: '/warehouse/docks' },
      { icon: Package, label: 'Packages inventory', to: '/warehouse/packages' },
      { icon: ClipboardCheck, label: 'Scan Packages', to: '/warehouse/scan' },
    ]
  }
];

const adminNav: NavSection[] = [
  {
    label: 'System Admin', items: [
      { icon: FileText, label: 'Feature Guide', to: '/features' },
      { icon: LayoutDashboard, label: 'Dashboard', to: '/admin' },
      { icon: Users, label: 'User Governance', to: '/admin/users' },
      { icon: Truck, label: 'Fleet Roster', to: '/admin/fleet' },
      { icon: Package, label: 'All Shipments', to: '/admin/shipments' },
      { icon: BarChart3, label: 'Analytics Studio', to: '/admin/analytics' },
      { icon: Shield, label: 'Security Audit', to: '/admin/audit' },
      { icon: Settings, label: 'System Settings', to: '/admin/settings' },
    ]
  }
];

const navMap: Record<UserRole, NavSection[]> = {
  customer: customerNav,
  fleet_manager: fleetNav,
  driver: driverNav,
  warehouse: warehouseNav,
  admin: adminNav,
};

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed, isMobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  const sections = navMap[user.role];
  const roleColor = getRoleColor(user.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItemStyles = (isActive: boolean) => {
    if (isActive) {
      return {
        linkClass: 'bg-[#EFF6FF] text-[#2563EB] shadow-sm font-bold border-l-4 border-[#2563EB]',
        iconClass: 'text-[#2563EB]',
      };
    }
    return {
      linkClass: 'text-[#475569] hover:text-[#1E293B] hover:bg-slate-50 border-l-4 border-transparent',
      iconClass: 'text-slate-400 group-hover:text-slate-600',
    };
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Logo Header */}
      <div className={`p-4 flex items-center gap-3 border-b border-slate-100 ${isCollapsed ? 'justify-center' : ''}`}>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="group w-9 h-9 bg-blue-50 hover:bg-blue-100/80 rounded-xl flex items-center justify-center border border-blue-100 shadow-sm flex-shrink-0 transition-all duration-200 focus:outline-none"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <Truck className="w-5 h-5 text-blue-600 group-hover:hidden transition-all duration-200" />
          <Settings className="w-5 h-5 text-blue-600 hidden group-hover:block transition-all duration-200" />
        </button>
        {!isCollapsed && (
          <div className="animate-in fade-in duration-300 min-w-0">
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none">FLEETTRACK</h1>
            <p className="text-[9.5px] text-[#2563EB] font-black uppercase tracking-[0.2em] mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-[#2563EB] rounded-full" />
              ERP Command
            </p>
          </div>
        )}
      </div>

      {/* Role Pill Banner */}
      {!isCollapsed && (
        <div className="px-4 py-3 border-b border-slate-100">
          <div
            style={{
              background: `${roleColor}12`,
              border: `1px solid ${roleColor}25`,
              borderRadius: '12px',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm" style={{ background: `${roleColor}20`, color: roleColor }}>
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">{user.name}</div>
              <div className="text-[10px] font-black uppercase tracking-wider mt-0.5" style={{ color: roleColor }}>
                {user.role.replace('_', ' ')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Sections */}
      <div className={`flex-1 overflow-y-auto ${isCollapsed ? 'px-1.5 py-3 space-y-3' : 'px-3 py-4 space-y-4'}`}>
        {sections.map((section) => (
          <section key={section.label}>
            {!isCollapsed && (
              <div className="flex items-center px-2.5 mb-1.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] whitespace-nowrap">
                  — {section.label}
                </span>
              </div>
            )}
            <nav className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to.split('/').length === 2}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => {
                    const styles = getNavItemStyles(isActive);
                    return `
                      relative transition-all duration-200 font-semibold group
                      ${styles.linkClass}
                      ${isCollapsed
                        ? 'flex flex-col items-center justify-center gap-1.5 py-2.5 rounded-xl text-[9.5px]'
                        : 'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs'
                      }
                    `;
                  }}
                >
                  {({ isActive }) => {
                    const styles = getNavItemStyles(isActive);
                    return (
                      <>
                        <div className="relative flex-shrink-0">
                          <item.icon className={`${isCollapsed ? 'w-5 h-5' : 'w-4.5 h-4.5'} transition-transform duration-200 group-hover:scale-105 ${styles.iconClass}`} />
                        </div>
                        {isCollapsed ? (
                          <span className="text-[9px] font-bold text-center leading-tight truncate w-full px-0.5 text-slate-500 group-hover:text-slate-800 transition-colors">{item.label}</span>
                        ) : (
                          <span className="truncate">{item.label}</span>
                        )}
                        {item.badge ? (
                          <span className="absolute right-2 bg-rose-500 text-white text-[9.5px] font-bold px-1.5 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        ) : null}
                        {isCollapsed && (
                          <div className="absolute left-full ml-3 px-2 py-1 bg-slate-900 text-white text-[11px] rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-xl z-50">
                            {item.label}
                          </div>
                        )}
                      </>
                    );
                  }}
                </NavLink>
              ))}
            </nav>
          </section>
        ))}
      </div>

      {/* Logout Action */}
      <div className="p-4 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className={`flex items-center gap-2.5 w-full text-left text-slate-600 hover:text-rose-600 hover:bg-rose-50/50 py-2 px-3 rounded-xl text-xs font-semibold transition-all`}
        >
          <LogOut className="w-4.5 h-4.5" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden md:block fixed inset-y-0 left-0 z-30 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <aside className={`md:hidden fixed inset-y-0 left-0 z-50 w-64 transition-transform duration-300 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
