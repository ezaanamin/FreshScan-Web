import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, AlertTriangle, Leaf, CheckCircle2, X, ArrowRight, Check } from 'lucide-react';
import { AuthUser, StoreSettings } from '../../types/retail';

interface TopbarNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'danger' | 'warning' | 'info';
  targetTab: string;
  isRead: boolean;
}

const DEFAULT_NOTIFICATIONS: TopbarNotification[] = [
  {
    id: 'notif-1',
    title: 'Spoilage Hazard Intercepted',
    message: 'Rotten Strawberry detected in Aisle 1 (Produce). Staff review required.',
    time: '2m ago',
    type: 'danger',
    targetTab: 'spoilage',
    isRead: false,
  },
  {
    id: 'notif-2',
    title: 'Stock Reorder Threshold Reached',
    message: 'Organic Bananas has reached 4 units (below min stock of 10).',
    time: '14m ago',
    type: 'warning',
    targetTab: 'inventory',
    isRead: false,
  },
  {
    id: 'notif-3',
    title: 'YOLO11 Vision Edge Operational',
    message: 'All 4 checkout vision camera nodes synced with PostgreSQL telemetry.',
    time: '35m ago',
    type: 'info',
    targetTab: 'overview',
    isRead: false,
  },
];

interface TopbarProps {
  searchQuery?: string;
  onSearch?: (query: string) => void;
  timeRange?: 'today' | '7days' | 'live';
  onTimeRangeChange?: (range: 'today' | '7days' | 'live') => void;
  onNavigateTab?: (tab: string) => void;
  onOpenNotifications?: () => void;
  currentUser?: AuthUser;
  onLogout?: () => void;
  settings?: StoreSettings;
}

export const Topbar: React.FC<TopbarProps> = ({
  searchQuery = '',
  onSearch,
  timeRange = 'today',
  onTimeRangeChange,
  onNavigateTab,
}) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<TopbarNotification[]>(DEFAULT_NOTIFICATIONS);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close notifications on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global ⌘ K / Ctrl + K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleNotificationClick = (notif: TopbarNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
    );
    setIsNotificationsOpen(false);
    onNavigateTab?.(notif.targetTab);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearch?.(e.target.value);
  };

  return (
    <header className="h-16 bg-panel border-b border-border px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Search Bar */}
      <div className="relative w-96">
        <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search SKU, produce, or retail branch..."
          className="w-full bg-panel-light border border-border text-white text-xs rounded-xl pl-10 pr-16 py-2.5 focus:outline-none focus:border-primary transition-colors placeholder:text-text-muted"
        />
        {searchQuery ? (
          <button
            onClick={() => onSearch?.('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-text-muted bg-panel border border-border px-1.5 py-0.5 rounded pointer-events-none">
            ⌘ K
          </kbd>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Time Filter Pills */}
        <div className="bg-panel-light border border-border rounded-xl p-1 flex items-center gap-1">
          <button
            onClick={() => onTimeRangeChange?.('today')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              timeRange === 'today'
                ? 'bg-panel-card text-white border border-border-light shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => onTimeRangeChange?.('7days')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              timeRange === '7days'
                ? 'bg-panel-card text-white border border-border-light shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => onTimeRangeChange?.('live')}
            className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              timeRange === 'live'
                ? 'bg-primary/20 text-primary border border-primary/30 shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            Live Stream
          </button>
        </div>

        {/* Notifications Button & Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className={`relative p-2 rounded-xl border transition-colors cursor-pointer ${
              isNotificationsOpen
                ? 'bg-panel-light text-white border-primary/40 ring-1 ring-primary/30'
                : 'text-text-secondary hover:text-white hover:bg-panel-light border-transparent hover:border-border'
            }`}
            title="Notifications & Alerts"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-danger text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Interactive Notification Popover Drawer */}
          {isNotificationsOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] w-88 bg-panel border border-border-light rounded-2xl shadow-2xl p-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border/70">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white tracking-wide">Live Store Alerts</h4>
                  {unreadCount > 0 ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-danger/20 text-danger border border-danger/30">
                      {unreadCount} new
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary border border-primary/30">
                      All caught up
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] text-text-muted hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" /> Mark all read
                  </button>
                )}
              </div>

              {/* Notification List */}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
                {notifications.map((notif) => {
                  const Icon =
                    notif.type === 'danger'
                      ? AlertTriangle
                      : notif.type === 'warning'
                      ? Leaf
                      : CheckCircle2;

                  return (
                    <button
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer group ${
                        notif.isRead
                          ? 'bg-panel-light/30 border-border/50 text-text-muted opacity-75 hover:opacity-100 hover:bg-panel-light/60'
                          : notif.type === 'danger'
                          ? 'bg-danger/10 border-danger/30 text-white hover:bg-danger/15'
                          : notif.type === 'warning'
                          ? 'bg-amber/10 border-amber/30 text-white hover:bg-amber/15'
                          : 'bg-primary/10 border-primary/30 text-white hover:bg-primary/15'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                          notif.type === 'danger'
                            ? 'bg-danger/20 text-danger border-danger/40'
                            : notif.type === 'warning'
                            ? 'bg-amber/20 text-amber border-amber/40'
                            : 'bg-primary/20 text-primary border-primary/40'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-white truncate group-hover:text-primary transition-colors">
                            {notif.title}
                          </p>
                          <span className="text-[10px] text-text-muted font-mono shrink-0">
                            {notif.time}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-secondary mt-0.5 leading-snug line-clamp-2">
                          {notif.message}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-[10px] text-primary font-semibold">
                          <span>View in {notif.targetTab}</span>
                          <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-border/70 flex items-center justify-between text-[11px] text-text-muted">
                <span>Vision & Sensor Pipeline</span>
                <span className="flex items-center gap-1 text-primary font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" /> Live
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
