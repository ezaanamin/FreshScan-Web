import React, { ReactNode, useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CheckCircle2 } from 'lucide-react';

import { StoreLocation, AuthUser, StoreSettings } from '../../types/retail';
import { formatLiveDateTimeString } from '../../utils/formatters';

interface LayoutProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  title: string;
  subtitle: string;
  children: ReactNode;
  searchQuery?: string;
  onSearch?: (query: string) => void;
  timeRange?: 'today' | '7days' | 'live';
  onTimeRangeChange?: (range: 'today' | '7days' | 'live') => void;
  onNavigateTab?: (tab: string) => void;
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

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onSelectTab,
  title,
  subtitle,
  children,
  searchQuery,
  onSearch,
  timeRange,
  onTimeRangeChange,
  onNavigateTab,
  activeStoreName,
  activeStoreCode,
  storeCount,
  stores,
  activeStore,
  onSelectActiveStore,
  currentUser,
  onLogout,
  settings,
}) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        activeStoreName={activeStoreName}
        activeStoreCode={activeStoreCode}
        storeCount={storeCount}
        stores={stores}
        activeStore={activeStore}
        onSelectActiveStore={onSelectActiveStore}
        currentUser={currentUser}
        onLogout={onLogout}
        settings={settings}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          searchQuery={searchQuery}
          onSearch={onSearch}
          timeRange={timeRange}
          onTimeRangeChange={onTimeRangeChange}
          onNavigateTab={onNavigateTab || onSelectTab}
          currentUser={currentUser}
          onLogout={onLogout}
          settings={settings}
        />

        <main className="p-8 space-y-6 max-w-[1720px] w-full mx-auto">
          {/* Header Title with Live Sync Indicator */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2">
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">{title}</h1>
              <p className="text-xs text-text-secondary mt-1">{subtitle}</p>
            </div>
            <div className="flex items-center gap-3 self-start md:self-auto text-xs text-text-muted">
              <span className="font-mono uppercase text-[11px] tracking-wider text-text-secondary">
                {formatLiveDateTimeString(currentDate, settings?.timeZone, settings?.timeFormat)}
              </span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-1.5 text-primary text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Synced just now
              </span>
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
};
