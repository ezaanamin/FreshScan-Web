import React, { useState, useEffect } from 'react';
import { Layout } from './components/layout/Layout';
import { OverviewPage } from './pages/OverviewPage';
import { StoresPage } from './pages/StoresPage';
import { SpoilagePage } from './pages/SpoilagePage';
import { InventoryPage } from './pages/InventoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { StoreLocation, AuthUser, StoreSettings, mapDbStoreToStoreLocation } from './types/retail';
import { INITIAL_SETTINGS } from './mockData';
import { API_BASE_URL } from './config';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [timeRange, setTimeRange] = useState<'today' | '7days' | 'live'>('today');
  const [stores, setStores] = useState<StoreLocation[]>([]);
  const [activeStore, setActiveStore] = useState<StoreLocation>({
    id: 1,
    name: 'Downtown Supermarket',
    code: '#104',
    address: '452 Market St, Financial District',
    city: 'San Francisco, CA',
    type: 'Supermarket',
    status: 'Online / Active',
    cameraNodes: 4,
    aisles: 12,
    manager: 'Alex Morgan',
    contactPhone: '+1 (415) 555-0194',
    isPrimary: true,
  });

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('freshscan_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [appSettings, setAppSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem('freshscan_store_settings');
      if (saved) {
        return { ...INITIAL_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to parse saved settings', e);
    }
    return INITIAL_SETTINGS;
  });

  const handleSaveSettings = (newSettings: StoreSettings) => {
    setAppSettings(newSettings);
    try {
      localStorage.setItem('freshscan_store_settings', JSON.stringify(newSettings));
    } catch (e) {
      console.error('Failed to persist settings', e);
    }
  };

  const fetchStores = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/stores`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map(mapDbStoreToStoreLocation);
          setStores(mapped);
          setActiveStore((curr) => {
            const found = mapped.find((s) => String(s.id) === String(curr?.id));
            if (found) return found;
            const primary = mapped.find((s) => s.isPrimary) || mapped[0];
            return primary || curr;
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch stores from backend', err);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('freshscan_auth_user', JSON.stringify(user));
    } catch (e) {
      console.error('Failed to store auth user', e);
    }
    if (user.role === 'STORE_ADMIN' && user.storeId) {
      const match = stores.find((s) => String(s.id) === String(user.storeId));
      if (match) {
        setActiveStore(match);
      }
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('freshscan_auth_user');
    } catch (e) {
      console.error('Failed to clear session', e);
    }
    setCurrentUser(null);
  };

  const getPageMeta = () => {
    switch (activeTab) {
      case 'stores':
        return {
          title: 'Stores & Locations',
          subtitle: 'Manage retail branches, connected vision scanner terminals, and regional store performance.',
        };
      case 'spoilage':
        return {
          title: 'Spoilage & Quality',
          subtitle: 'Catch quality risks early and keep fresh produce moving.',
        };
      case 'inventory':
        return {
          title: 'Inventory & Stock',
          subtitle: 'Track availability, predict shortages, and replenish with confidence.',
        };
      case 'settings':
        return {
          title: 'Settings',
          subtitle: 'Manage your store, AI detection rules, and connected edge systems.',
        };
      case 'overview':
      default:
        return {
          title: 'Operations overview',
          subtitle: 'Real-time visibility. Smarter checkouts. Fresher produce.',
        };
    }
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const meta = getPageMeta();

  return (
    <Layout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      title={meta.title}
      subtitle={meta.subtitle}
      searchQuery={searchQuery}
      onSearch={setSearchQuery}
      timeRange={timeRange}
      onTimeRangeChange={setTimeRange}
      onNavigateTab={setActiveTab}
      activeStoreName={activeStore.name}
      activeStoreCode={activeStore.code}
      storeCount={stores.length}
      stores={stores}
      activeStore={activeStore}
      onSelectActiveStore={setActiveStore}
      currentUser={currentUser}
      onLogout={handleLogout}
      settings={appSettings}
    >
      {activeTab === 'overview' && (
        <OverviewPage
          activeStore={activeStore}
          currency={appSettings.currency}
          searchQuery={searchQuery}
          timeRange={timeRange}
          onNavigateToStores={() => setActiveTab('stores')}
          onNavigateToLanes={() => setActiveTab('stores')}
          onNavigateToSpoilage={() => setActiveTab('spoilage')}
          onNavigateToInventory={() => setActiveTab('inventory')}
        />
      )}
      {activeTab === 'stores' && (
        <StoresPage
          stores={stores}
          activeStoreId={activeStore.id}
          currency={appSettings.currency}
          searchQuery={searchQuery}
          onSelectActiveStore={setActiveStore}
          onStoresUpdated={() => {
            fetchStores();
          }}
          onNavigateToInventory={() => setActiveTab('inventory')}
          currentUserRole={currentUser.role}
          currentUserId={currentUser.id}
        />
      )}
      {activeTab === 'spoilage' && (
        <SpoilagePage
          activeStore={activeStore}
          currency={appSettings.currency}
          searchQuery={searchQuery}
        />
      )}
      {activeTab === 'inventory' && (
        <InventoryPage
          activeStore={activeStore}
          currency={appSettings.currency}
          searchQuery={searchQuery}
          onNavigateToStores={() => setActiveTab('stores')}
        />
      )}
      {activeTab === 'settings' && (
        <SettingsPage
          settings={appSettings}
          onSaveSettings={handleSaveSettings}
          activeStore={activeStore}
          onStoreUpdated={() => fetchStores()}
        />
      )}
    </Layout>
  );
};

export default App;
