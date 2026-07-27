import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, LogOut, ShieldCheck, UserCheck, Truck, Package, Activity, X } from 'lucide-react';
import { useAuth, getRoleLabel } from '../../context/AuthContext';
import type { UserRole } from '../../types';
import { mockShipments, mockVehicles, mockDrivers, mockPackages } from '../../data/mockData';

interface HeaderProps {
  pageTitle: string;
  sectionTitle: string;
  isMobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ pageTitle, sectionTitle, isMobileOpen, setMobileOpen }) => {
  const { user, logout, switchRole } = useAuth();
  const navigate = useNavigate();

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [notifications, setNotifications] = useState([
    { id: '1', title: 'High Temperature Alert', text: 'Reefer Truck TRK-102 temperature spike detected', time: '5m ago', read: false },
    { id: '2', title: 'Proof of Delivery Uploaded', text: 'Consignment SHP-8821 delivered by Rajesh Kumar', time: '12m ago', read: false },
    { id: '3', title: 'Dock Assignment Ready', text: 'Dock B-2 ready for unload at Mumbai Hub', time: '45m ago', read: true },
  ]);

  if (!user) return null;

  const roles: { role: UserRole; name: string; route: string; desc: string; icon: React.ReactNode }[] = [
    { role: 'customer', name: 'Customer', route: '/customer', desc: 'Book shipments, track orders & view invoices', icon: <UserCheck className="w-5 h-5 text-indigo-500" /> },
    { role: 'fleet_manager', name: 'Fleet Manager', route: '/fleet', desc: 'Manage fleet, drivers, routes & maintenance', icon: <Truck className="w-5 h-5 text-emerald-500" /> },
    { role: 'driver', name: 'Driver App', route: '/driver', desc: 'Execute assigned trips & capture POD signature', icon: <Activity className="w-5 h-5 text-amber-500" /> },
    { role: 'warehouse', name: 'Warehouse Staff', route: '/warehouse', desc: 'Scan packages & manage dock assignments', icon: <Package className="w-5 h-5 text-blue-500" /> },
    { role: 'admin', name: 'Administrator', route: '/admin', desc: 'System governance, user roles & audit logs', icon: <ShieldCheck className="w-5 h-5 text-rose-500" /> },
  ];

  const handleRoleSelect = (role: UserRole, route: string) => {
    switchRole(role);
    setShowRoleModal(false);
    navigate(route);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Search results calculation
  const searchResults = searchQuery.trim() ? {
    shipments: mockShipments.filter(s => s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) || s.pickup.city.toLowerCase().includes(searchQuery.toLowerCase()) || s.delivery.city.toLowerCase().includes(searchQuery.toLowerCase())),
    vehicles: mockVehicles.filter(v => v.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) || v.model.toLowerCase().includes(searchQuery.toLowerCase())),
    drivers: mockDrivers.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.licenseNumber.toLowerCase().includes(searchQuery.toLowerCase())),
    packages: mockPackages.filter(p => p.barcode.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase())),
  } : null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 h-16 px-4 md:px-6 flex items-center justify-between shadow-xs">
      {/* Left Section: Breadcrumb & Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileOpen(!isMobileOpen)}
          className="md:hidden w-8 h-8 flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 mr-1 flex-shrink-0"
        >
          <span className="sr-only">Toggle navigation</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>

        <div className="flex flex-col select-none">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-slate-900 tracking-tight">{pageTitle}</span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold">
              {sectionTitle}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider hidden sm:inline">
            FleetTrack Enterprise v2.5
          </span>
        </div>
      </div>

      {/* Right Section: Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Search Trigger */}
        <button
          onClick={() => setShowSearchModal(true)}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 transition-all cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span>Search tracking, vehicle, driver...</span>
          <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[9px] font-mono text-slate-400">Ctrl K</kbd>
        </button>

        {/* Quick Role Switcher Button */}
        <button
          onClick={() => setShowRoleModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
          title="Switch Role Demo Mode"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Switch Role</span>
        </button>

        {/* Notifications Button */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all text-slate-600 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center text-[9px] font-extrabold animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-[90] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-xs font-bold text-slate-800">System Notifications</h4>
                </div>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-3 text-xs transition-colors ${n.read ? 'bg-white' : 'bg-indigo-50/40'}`}>
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-slate-800">{n.title}</span>
                      <span className="text-[10px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="text-slate-600 mt-1 text-[11px] leading-relaxed">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-9 h-9 flex items-center justify-center bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-xl transition-all text-slate-600 hover:text-rose-600 cursor-pointer"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>

        {/* User Info & Role Badge */}
        <div className="hidden lg:flex items-center gap-2 border-l border-slate-200 pl-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center font-extrabold text-xs shadow-xs select-none">
            {user.name.charAt(0)}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-slate-900 leading-tight">{user.name}</span>
            <span className="text-[10px] font-bold text-indigo-600">{getRoleLabel(user.role)}</span>
          </div>
        </div>
      </div>

      {/* Role Switcher Modal via Portal */}
      {showRoleModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Switch Persona</h3>
                <p className="text-xs text-slate-500 mt-0.5">Test full ERP workflows by switching system roles instantly</p>
              </div>
              <button onClick={() => setShowRoleModal(false)} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {roles.map((r) => {
                const isActive = user.role === r.role;
                return (
                  <button
                    key={r.role}
                    onClick={() => handleRoleSelect(r.role, r.route)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-500/20'
                        : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="p-2 bg-white rounded-xl shadow-xs border border-slate-100 flex-shrink-0">
                      {r.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{r.name}</span>
                        {isActive && (
                          <span className="px-2 py-0.5 bg-indigo-600 text-white rounded-full text-[9px] font-extrabold uppercase">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{r.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Global Search Modal via Portal */}
      {showSearchModal && createPortal(
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-start justify-center pt-20 p-4 animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-5 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="relative flex items-center">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracking #, vehicle, driver, package..."
                className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                autoFocus
              />
              <button onClick={() => setShowSearchModal(false)} className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {searchResults && (
              <div className="mt-4 max-h-80 overflow-y-auto space-y-3 divide-y divide-slate-100 pt-2">
                {searchResults.shipments.length > 0 && (
                  <div>
                    <h5 className="text-[10px] font-black uppercase text-indigo-600 tracking-wider mb-2">Shipments ({searchResults.shipments.length})</h5>
                    {searchResults.shipments.map(s => (
                      <div key={s.id} onClick={() => { setShowSearchModal(false); navigate(`/customer/track?tracking=${s.trackingNumber}`); }} className="p-2 hover:bg-slate-50 rounded-lg cursor-pointer flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-800">{s.trackingNumber}</span>
                        <span className="text-slate-500">{s.pickup.city} → {s.delivery.city}</span>
                      </div>
                    ))}
                  </div>
                )}
                {searchResults.vehicles.length > 0 && (
                  <div className="pt-2">
                    <h5 className="text-[10px] font-black uppercase text-emerald-600 tracking-wider mb-2">Vehicles ({searchResults.vehicles.length})</h5>
                    {searchResults.vehicles.map(v => (
                      <div key={v.id} onClick={() => { setShowSearchModal(false); navigate('/fleet/vehicles'); }} className="p-2 hover:bg-slate-50 rounded-lg cursor-pointer flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-800">{v.registrationNumber} ({v.model})</span>
                        <span className="text-slate-500">{v.status}</span>
                      </div>
                    ))}
                  </div>
                )}
                {searchResults.drivers.length > 0 && (
                  <div className="pt-2">
                    <h5 className="text-[10px] font-black uppercase text-amber-600 tracking-wider mb-2">Drivers ({searchResults.drivers.length})</h5>
                    {searchResults.drivers.map(d => (
                      <div key={d.id} onClick={() => { setShowSearchModal(false); navigate('/fleet/drivers'); }} className="p-2 hover:bg-slate-50 rounded-lg cursor-pointer flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-800">{d.name}</span>
                        <span className="text-slate-500">{d.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};

export default Header;
