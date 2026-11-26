import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  Store,
  Leaf,
  Box,
  Settings,
  ChevronDown,
  Check,
  Building2,
  ExternalLink,
  Lock,
  LogOut,
  Clock,
  User,
} from 'lucide-react';
import { StoreLocation, AuthUser, StoreSettings } from '../../types/retail';
import { formatShiftTimeString } from '../../utils/formatters';

interface SidebarProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  exceptionCount?: number;
  activeStoreName?: string;
  activeStoreCode?: string;
  storeCount?: number;
  stores?: StoreLocation[];
  activeStore?: StoreLocation;
  onSelectActiveStore?: (store: StoreLocation) => void;
  currentUser?: AuthUser;
  onLogout?: () => void;
  settings?: StoreSettings;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  exceptionCount = 0,
  activeStoreName = 'Downtown Supermarket',
  activeStoreCode = '#104',
  storeCount = 4,
  stores = [],
  activeStore,
  onSelectActiveStore,
  currentUser,
  onLogout,
  settings,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
  const isStoreAdmin = currentUser?.role === 'STORE_ADMIN';
  const initials = (currentUser?.fullName || 'User')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  const currentStoreName = activeStore?.name || activeStoreName;
  const currentStoreCode = activeStore?.code || activeStoreCode;
  const totalStoreCount = stores.length > 0 ? stores.length : storeCount;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'stores', label: 'Stores & Locations', icon: Store, badge: totalStoreCount < 10 ? `0${totalStoreCount}` : `${totalStoreCount}` },
    { id: 'spoilage', label: 'Spoilage & Quality', icon: Leaf, alertBadge: exceptionCount > 0 ? exceptionCount : undefined },
    { id: 'inventory', label: 'Inventory & Stock', icon: Box },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-panel border-r border-border flex flex-col justify-between shrink-0 h-screen sticky top-0 select-none z-30">
      <div>
        {/* Brand Header */}
        <div className="p-4 flex items-center gap-3 border-b border-border/50">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center p-1.5 shrink-0 shadow-sm shadow-primary/20">
            <img
              src="/logo_icon.png"
              alt="FreshScan AI Logo"
              className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(0,176,116,0.3)]"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-white tracking-tight leading-tight text-base">FreshScan</h1>
              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">AI</span>
            </div>
            <p className="text-[10px] tracking-wider text-text-muted font-semibold uppercase">Retail Ops · Vision</p>
          </div>
        </div>

        {/* Store Selector Dropdown */}
        <div className="p-3 relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            title={isStoreAdmin ? "Locked to Assigned Store" : "Switch Active Store"}
            className={`w-full text-left bg-panel-light border rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all group ${
              isDropdownOpen
                ? 'border-primary ring-1 ring-primary/40 bg-panel-light/90'
                : 'border-border hover:border-primary/40'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              {activeStore?.logoUrl ? (
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-panel border border-primary/40 shrink-0 p-0.5 shadow-sm">
                  <img src={activeStore.logoUrl} alt={currentStoreName} className="w-full h-full object-contain" />
                </div>
              ) : null}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {isStoreAdmin ? (
                    <>
                      <Lock className="w-3 h-3 text-amber" />
                      <p className="text-[10px] uppercase font-bold text-amber tracking-wider">
                        Assigned Location
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider group-hover:text-primary transition-colors">
                        Active Store (HQ)
                      </p>
                    </>
                  )}
                </div>
                <p className="text-xs font-bold text-white mt-0.5 truncate">{currentStoreName}</p>
                <div className="flex items-center gap-1 text-[10px] text-text-muted font-mono mt-0.5">
                  <span>{currentStoreCode}</span>
                  {activeStore?.type && <span>• {activeStore.type}</span>}
                </div>
              </div>
            </div>
            {isStoreAdmin ? (
              <Lock className="w-3.5 h-3.5 text-amber/70 shrink-0" />
            ) : (
              <ChevronDown
                className={`w-4 h-4 text-text-muted group-hover:text-white transition-transform duration-200 shrink-0 ${
                  isDropdownOpen ? 'rotate-180 text-primary' : ''
                }`}
              />
            )}
          </button>

          {/* Interactive Floating Store Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute top-[calc(100%-4px)] left-3 right-3 bg-panel border border-border-light rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-1">
              <div className="px-2 py-1 flex items-center justify-between border-b border-border/60 pb-1.5 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                  {isStoreAdmin ? 'Branch Scope' : 'Switch Store'}
                </span>
                <span className="text-[10px] font-mono text-primary font-bold">
                  {isStoreAdmin ? 'Locked' : `${stores.length} Locations`}
                </span>
              </div>

              {isStoreAdmin && (
                <div className="p-2 bg-amber/10 border border-amber/30 rounded-lg text-[10px] text-amber mb-1 space-y-0.5">
                  <p className="font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Store Admin Restriction
                  </p>
                  <p className="text-text-muted leading-tight">
                    Your account is bound strictly to this store. Super Admin privileges are required to switch stores.
                  </p>
                </div>
              )}

              <div className="max-h-56 overflow-y-auto space-y-1 pr-0.5">
                {stores.length > 0 ? (
                  stores.map((store) => {
                    const isSelected = String(store.id) === String(activeStore?.id);
                    const canSelect = !isStoreAdmin || isSelected;

                    return (
                      <button
                        key={store.id}
                        disabled={!canSelect}
                        onClick={() => {
                          if (canSelect) {
                            onSelectActiveStore?.(store);
                            setIsDropdownOpen(false);
                          }
                        }}
                        className={`w-full text-left p-2 rounded-lg text-xs transition-all flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-primary/20 text-white border border-primary/40 font-bold'
                            : !canSelect
                            ? 'opacity-40 cursor-not-allowed text-text-muted'
                            : 'text-text-secondary hover:text-white hover:bg-panel-light'
                        }`}
                      >
                        <div className="min-w-0 flex items-start gap-2">
                          {store.logoUrl ? (
                            <div className="w-4 h-4 rounded overflow-hidden bg-background border border-border/80 shrink-0 mt-0.5 p-0.5">
                              <img src={store.logoUrl} alt={store.name} className="w-full h-full object-contain" />
                            </div>
                          ) : (
                            <Building2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isSelected ? 'text-primary' : 'text-text-muted'}`} />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold leading-tight">{store.name}</p>
                            <p className="text-[10px] text-text-muted font-mono mt-0.5">
                              {store.code} · {store.city}
                            </p>
                          </div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                        {!canSelect && <Lock className="w-3 h-3 text-text-muted shrink-0" />}
                      </button>
                    );
                  })
                ) : (
                  <div className="p-3 text-center text-xs text-text-muted">
                    No stores available
                  </div>
                )}
              </div>

              {/* Manage All Stores Link */}
              <div className="pt-1.5 border-t border-border/60">
                <button
                  onClick={() => {
                    setIsDropdownOpen(false);
                    onSelectTab('stores');
                  }}
                  className="w-full py-1.5 px-2 rounded-lg text-[11px] font-medium text-primary hover:text-primary-light hover:bg-primary/10 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Store className="w-3 h-3" /> View stores directory
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Section */}
        <div className="px-3 py-2">
          <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider px-3 mb-2">Workspace</p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-primary/15 text-primary-light font-semibold border border-primary/30 shadow-sm'
                      : 'text-text-secondary hover:text-white hover:bg-panel-light/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-text-muted'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[11px] font-mono text-text-muted">{item.badge}</span>
                  )}
                  {item.alertBadge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-danger/20 text-danger border border-danger/40">
                      {item.alertBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Section: Active Shift & User Profile */}
      <div className="p-3 border-t border-border/60 space-y-2 mt-auto">
        {/* Operating Shift Badge */}
        <div className="px-3 py-2 rounded-xl bg-panel-light/70 border border-border/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                  {settings?.shiftName || 'Shift A'}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              </div>
              <p className="text-[11px] font-mono font-medium text-white truncate">
                {formatShiftTimeString(settings?.shiftStart || '06:00', settings?.timeFormat)} – {formatShiftTimeString(settings?.shiftEnd || '14:30', settings?.timeFormat)}
              </p>
            </div>
          </div>
        </div>

        {/* User Profile Card with Upward Floating Popover */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
              isProfileOpen
                ? 'bg-panel-light border-primary ring-1 ring-primary/40'
                : 'bg-panel-light/50 border-border hover:bg-panel-light hover:border-border-light'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0 pr-1">
              <div
                className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center font-bold text-xs shrink-0 border shadow-sm ${
                  isSuperAdmin
                    ? 'bg-primary/20 text-primary border-primary/40 shadow-primary/20'
                    : 'bg-amber/20 text-amber border-amber/40 shadow-amber/20'
                }`}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-white leading-tight truncate">
                    {currentUser?.fullName || 'Signed In'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`px-1 py-0.2 rounded text-[8px] font-mono font-bold uppercase border leading-none shrink-0 ${
                      isSuperAdmin
                        ? 'bg-primary/15 text-primary border-primary/30'
                        : 'bg-amber/15 text-amber border-amber/30'
                    }`}
                  >
                    {isSuperAdmin ? 'HQ ADMIN' : 'STORE ADMIN'}
                  </span>
                  <span className="text-[10px] text-text-muted truncate">
                    {isSuperAdmin ? 'All Stores' : currentUser?.storeName || currentStoreName}
                  </span>
                </div>
              </div>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-text-muted group-hover:text-white transition-transform shrink-0 ${
                isProfileOpen ? 'rotate-180 text-primary' : ''
              }`}
            />
          </button>

          {/* Upward Floating Popover Menu */}
          {isProfileOpen && (
            <div className="absolute left-0 right-0 bottom-[calc(100%+8px)] bg-panel border border-border-light rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150 space-y-3">
              <div className="px-1 py-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
                    Current Account
                  </span>
                  <span
                    className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                      isSuperAdmin
                        ? 'bg-primary/20 text-primary border-primary/40'
                        : 'bg-amber/20 text-amber border-amber/40'
                    }`}
                  >
                    {isSuperAdmin ? 'SUPER_ADMIN' : 'STORE_ADMIN'}
                  </span>
                </div>
                <p className="text-sm font-bold text-white mt-1.5 truncate">{currentUser?.fullName}</p>
                <p className="text-xs text-text-muted font-mono truncate">{currentUser?.email}</p>
                {currentUser?.storeName && (
                  <p className="text-[11px] text-primary mt-2 flex items-center gap-1.5 bg-primary/10 border border-primary/25 rounded-lg px-2.5 py-1">
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Assigned: {currentUser.storeName}</span>
                  </p>
                )}
              </div>

              {/* Log Out Action */}
              {onLogout && (
                <div className="pt-2 border-t border-border/60">
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full p-2.5 rounded-xl text-xs font-semibold text-danger hover:bg-danger/15 border border-transparent hover:border-danger/30 flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </span>
                    <span className="text-[10px] opacity-70 font-mono">End Session</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
