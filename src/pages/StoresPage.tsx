import React, { useState, useEffect } from 'react';
import {
  Store,
  Plus,
  Search,
  Building2,
  MapPin,
  Activity,
  CheckCircle2,
  Edit3,
  Trash2,
  Star,
  RefreshCw,
  AlertCircle,
  X,
  Phone,
  UserCheck,
  Video,
  Layers,
  TrendingUp,
  Leaf,
  Box,
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { MetricCard } from '../components/common/MetricCard';
import { StoreLocation, InventoryItem, mapDbStoreToStoreLocation } from '../types/retail';
import { formatCurrency, getCurrencyCode } from '../utils/formatters';
import { API_BASE_URL } from '../config';

const STORAGE_KEY = 'freshscan_stores_network';

const DEFAULT_STORES: StoreLocation[] = [
  {
    id: 'store-104',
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
    freshnessScore: 98.0,
    onHandUnits: 15,
    inventoryValuation: 22.50,
  },
  {
    id: 'store-108',
    name: 'Westside Grocers & Market',
    code: '#108',
    address: '882 Sunset Blvd, Westside',
    city: 'San Francisco, CA',
    type: 'Express Mart',
    status: 'Online / Active',
    cameraNodes: 3,
    aisles: 8,
    manager: 'Elena Vance',
    contactPhone: '+1 (415) 555-0322',
    freshnessScore: 97.4,
    onHandUnits: 1240,
    inventoryValuation: 3850.00,
  },
  {
    id: 'store-112',
    name: 'Uptown Fresh Produce Mart',
    code: '#112',
    address: '1204 Pine St, Uptown',
    city: 'Oakland, CA',
    type: 'Produce Center',
    status: 'Restocking',
    cameraNodes: 3,
    aisles: 6,
    manager: 'Marcus Reed',
    contactPhone: '+1 (510) 555-0811',
    freshnessScore: 98.2,
    onHandUnits: 890,
    inventoryValuation: 2410.00,
  },
  {
    id: 'store-120',
    name: 'Metro Cold Storage Hub',
    code: '#120',
    address: '300 Terminal Way, Port District',
    city: 'Oakland, CA',
    type: 'Cold Storage Hub',
    status: 'Online / Active',
    cameraNodes: 2,
    aisles: 4,
    manager: 'Sarah Chen',
    contactPhone: '+1 (510) 555-0943',
    freshnessScore: 99.1,
    onHandUnits: 4500,
    inventoryValuation: 14200.00,
  },
];

interface StoresPageProps {
  stores?: StoreLocation[];
  activeStoreId?: number | string;
  currency?: string;
  searchQuery?: string;
  onSelectActiveStore?: (store: StoreLocation) => void;
  onNavigateToInventory?: () => void;
  onStoresUpdated?: () => void;
  currentUserRole?: 'SUPER_ADMIN' | 'STORE_ADMIN' | 'STAFF';
  currentUserId?: number;
}

export const StoresPage: React.FC<StoresPageProps> = ({
  stores: initialStores,
  activeStoreId = 1,
  currency,
  searchQuery: externalSearchQuery,
  onSelectActiveStore,
  onNavigateToInventory,
  onStoresUpdated,
  currentUserRole = 'SUPER_ADMIN',
  currentUserId,
}) => {
  const [stores, setStores] = useState<StoreLocation[]>(initialStores || []);
  const [searchQuery, setSearchQuery] = useState(externalSearchQuery || '');

  useEffect(() => {
    if (externalSearchQuery !== undefined) {
      setSearchQuery(externalSearchQuery);
    }
  }, [externalSearchQuery]);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreLocation | null>(null);
  const [deletingStore, setDeletingStore] = useState<StoreLocation | null>(null);
  const [alertNotice, setAlertNotice] = useState<string | null>(null);
  const [isLoadingLiveDb, setIsLoadingLiveDb] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state for Add/Edit
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formType, setFormType] = useState<StoreLocation['type']>('Supermarket');
  const [formStatus, setFormStatus] = useState<StoreLocation['status']>('Online / Active');
  const [formCameras, setFormCameras] = useState('4');
  const [formAisles, setFormAisles] = useState('10');
  const [formManager, setFormManager] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAdminName, setFormAdminName] = useState('');
  const [formAdminEmail, setFormAdminEmail] = useState('');
  const [formAdminPassword, setFormAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Fetch live stores from backend PostgreSQL
  const fetchLiveStores = async () => {
    setIsLoadingLiveDb(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/stores`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const mapped = data.map(mapDbStoreToStoreLocation);
          setStores(mapped);
          onStoresUpdated?.();
        }
      }
    } catch (err) {
      console.error('Failed to fetch stores from backend', err);
    } finally {
      setIsLoadingLiveDb(false);
    }
  };

  useEffect(() => {
    fetchLiveStores();
  }, []);

  useEffect(() => {
    if (initialStores && initialStores.length > 0) {
      setStores(initialStores);
    }
  }, [initialStores]);

  const openAddModal = () => {
    const codeNum = Math.floor(Math.random() * 800 + 200);
    setFormName('');
    setFormCode(`#${codeNum}`);
    setFormAddress('');
    setFormCity('San Francisco, CA');
    setFormType('Supermarket');
    setFormStatus('Online / Active');
    setFormCameras('4');
    setFormAisles('10');
    setFormManager('Jordan Lee');
    setFormPhone('+1 (415) 555-0100');
    setFormAdminName('Jordan Lee');
    setFormAdminEmail(`manager.${codeNum}@freshscan.io`);
    setFormAdminPassword(`Store${codeNum}!`);
    setShowPassword(false);
    setIsAddModalOpen(true);
  };

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('Please enter a store name');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanCode = formCode.replace('#', '').trim() || String(Math.floor(Math.random() * 800 + 200));
      const payload = {
        name: formName.trim(),
        code: cleanCode,
        address: formAddress.trim() || 'New Store Address',
        city: formCity.trim() || 'San Francisco, CA',
        store_type: formType,
        status: formStatus,
        camera_nodes: Math.max(1, parseInt(formCameras, 10) || 2),
        aisles: Math.max(1, parseInt(formAisles, 10) || 6),
        manager: formManager.trim() || 'Store Manager',
        contact_phone: formPhone.trim() || '+1 (415) 555-0100',
        is_primary: false,
        admin_name: formAdminName.trim() || formManager.trim(),
        admin_email: formAdminEmail.trim() || `manager.${cleanCode.toLowerCase()}@freshscan.io`,
        admin_password: formAdminPassword.trim() || `Store${cleanCode}!`,
      };

      const res = await fetch(`${API_BASE_URL}/api/stores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const created = await res.json();
        await fetchLiveStores();
        setIsAddModalOpen(false);
        setAlertNotice(`✓ Store "${created.name}" and Store Admin account "${created.admin_email || formAdminEmail}" provisioned in PostgreSQL!`);
        setTimeout(() => setAlertNotice(null), 5000);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(`Failed to create store: ${err.detail || 'Server error'}`);
      }
    } catch (err: any) {
      alert(`Network error creating store: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (store: StoreLocation) => {
    setEditingStore(store);
    setFormName(store.name);
    setFormCode(store.code);
    setFormAddress(store.address);
    setFormCity(store.city);
    setFormType(store.type);
    setFormStatus(store.status);
    setFormCameras(store.cameraNodes.toString());
    setFormAisles(store.aisles.toString());
    setFormManager(store.manager);
    setFormPhone(store.contactPhone || '');
  };

  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore) return;
    if (!formName.trim()) {
      alert('Please enter a store name');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanCode = formCode.replace('#', '').trim();
      const payload = {
        name: formName.trim(),
        code: cleanCode,
        address: formAddress.trim(),
        city: formCity.trim(),
        store_type: formType,
        status: formStatus,
        camera_nodes: Math.max(1, parseInt(formCameras, 10) || 1),
        aisles: Math.max(1, parseInt(formAisles, 10) || 1),
        manager: formManager.trim(),
        contact_phone: formPhone.trim(),
      };

      const res = await fetch(`${API_BASE_URL}/api/stores/${editingStore.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await fetchLiveStores();
        setEditingStore(null);
        setAlertNotice(`✓ Store "${formName}" updated successfully in PostgreSQL!`);
        setTimeout(() => setAlertNotice(null), 4000);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(`Failed to update store: ${err.detail || 'Server error'}`);
      }
    } catch (err: any) {
      alert(`Network error updating store: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStore = async () => {
    if (!deletingStore) return;
    if (deletingStore.isPrimary) {
      alert('Primary flagship store cannot be deleted.');
      setDeletingStore(null);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/stores/${deletingStore.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        await fetchLiveStores();
        setAlertNotice(`✓ Store "${deletingStore.name}" and associated inventory deleted from PostgreSQL.`);
        setDeletingStore(null);
        setTimeout(() => setAlertNotice(null), 4000);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(`Failed to delete store: ${err.detail || 'Server error'}`);
      }
    } catch (err: any) {
      alert(`Network error deleting store: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter stores by search query & type
  const filteredStores = stores.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.manager.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === 'all' || s.type === typeFilter;
    return matchesSearch && matchesType;
  });

  // Calculate network metrics
  const totalStores = stores.length;
  const activeStoresCount = stores.filter((s) => s.status === 'Online / Active').length;
  const totalCameraNodes = stores.reduce((acc, curr) => acc + curr.cameraNodes, 0);
  const avgNetworkFreshness =
    stores.reduce((acc, curr) => acc + (curr.freshnessScore || 98), 0) / (stores.length || 1);
  const totalNetworkValuation = stores.reduce(
    (acc, curr) => acc + (curr.inventoryValuation || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Top 4 Network KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Store Network"
          value={totalStores.toString()}
          unit="locations"
          change={`${activeStoresCount} active online`}
          changeType="positive"
          subtext="Centralized Vision Telemetry"
          icon={Store}
        />
        <MetricCard
          title="Active AI Vision Nodes"
          value={totalCameraNodes.toString()}
          unit="terminals"
          change="YOLO11 Edge"
          changeType="positive"
          subtext="High-speed ingestion cameras"
          icon={Video}
        />
        <MetricCard
          title="Network Freshness Benchmark"
          value={`${avgNetworkFreshness.toFixed(1)}%`}
          unit="Fresh"
          change="+1.4% vs regional"
          changeType="positive"
          progressPercent={Math.round(avgNetworkFreshness)}
          subtext="Live produce quality index"
          icon={Leaf}
        />
        <MetricCard
          title="Total Network Valuation"
          value={formatCurrency(totalNetworkValuation, currency)}
          unit={currency ? getCurrencyCode(currency) : 'USD'}
          subtext="Across registered inventory"
          changeType="positive"
          icon={TrendingUp}
        />
      </div>

      {alertNotice && (
        <div className="bg-primary/20 border border-primary/40 text-primary-light px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>{alertNotice}</span>
          <button onClick={() => setAlertNotice(null)} className="text-white hover:underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Control Bar: Search, Filters, Add Store Button */}
      <div className="bg-panel border border-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-white">Store Locations & Retail Nodes</h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-primary/15 text-primary border border-primary/30 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              {filteredStores.length} of {stores.length} Locations
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchLiveStores}
              disabled={isLoadingLiveDb}
              title="Sync Stores with PostgreSQL"
              className="px-3 py-1.5 bg-panel-light border border-border hover:border-border-light text-white rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLiveDb ? 'animate-spin text-primary' : 'text-text-muted'}`} />
              Sync Telemetry
            </button>
            {currentUserRole === 'SUPER_ADMIN' ? (
              <button
                onClick={openAddModal}
                className="px-4 py-2 bg-primary hover:bg-primary-hover text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm shadow-primary/20"
              >
                <Plus className="w-4 h-4" /> Add Store Location
              </button>
            ) : (
              <span
                className="px-3 py-2 bg-panel-light/60 border border-border text-text-muted rounded-xl text-xs flex items-center gap-1.5 cursor-not-allowed select-none"
                title="Only HQ Super Admins can provision new retail branches"
              >
                <Lock className="w-3.5 h-3.5 text-text-muted" /> Add Store (Super Admin Only)
              </span>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2 border-t border-border/60">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by store name, code (#104), city, manager..."
              className="w-full bg-panel-light border border-border text-white text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-primary transition-colors placeholder:text-text-muted"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
            {['all', 'Supermarket', 'Express Mart', 'Produce Center', 'Cold Storage Hub'].map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  typeFilter === type
                    ? 'bg-panel-card text-white border border-border-light shadow-sm'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                {type === 'all' ? 'All Formats' : type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Store Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-5">
        {filteredStores.map((store) => {
          const isActive = String(store.id) === String(activeStoreId);
          const isOperational = store.status === 'Online / Active';
          const isOwnStore = Boolean(
            (store.adminUserId && store.adminUserId === currentUserId) ||
            String(store.id) === String(activeStoreId)
          );
          const canSwitchToStore = currentUserRole === 'SUPER_ADMIN' || isOwnStore;
          const canEditStore = currentUserRole === 'SUPER_ADMIN' || isOwnStore;

          return (
            <div
              key={store.id}
              className={`bg-panel border rounded-2xl p-6 transition-all shadow-sm flex flex-col justify-between space-y-5 ${
                isActive
                  ? 'border-primary shadow-md shadow-primary/10 ring-1 ring-primary/40'
                  : 'border-border hover:border-border-light'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border overflow-hidden p-1 ${
                      isActive
                        ? 'bg-primary/20 text-primary border-primary/40 shadow-sm shadow-primary/20'
                        : 'bg-panel-light text-text-muted border-border'
                    }`}
                  >
                    {store.logoUrl ? (
                      <img src={store.logoUrl} alt={store.name} className="w-full h-full object-contain" />
                    ) : (
                      <Building2 className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{store.name}</h3>
                      <span className="font-mono text-xs font-bold text-text-muted bg-panel-light border border-border px-2 py-0.5 rounded">
                        {store.code}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-text-muted mt-1">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>{store.address}, {store.city}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border flex items-center gap-1 ${
                      isOperational
                        ? 'bg-primary/15 text-primary border-primary/30'
                        : store.status === 'Restocking'
                        ? 'bg-amber/20 text-amber border-amber/40'
                        : 'bg-danger/20 text-danger border-danger/40'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isOperational ? 'bg-primary' : store.status === 'Restocking' ? 'bg-amber' : 'bg-danger'
                      }`}
                    />
                    {store.status}
                  </span>
                  <span className="text-[10px] font-medium text-text-muted bg-panel-light border border-border px-2 py-0.5 rounded">
                    {store.type}
                  </span>
                </div>
              </div>

              {/* Store Telemetry Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-panel-light/60 border border-border/80 rounded-xl p-3.5 text-xs">
                <div>
                  <span className="text-[11px] text-text-muted block mb-0.5">Produce Freshness</span>
                  <span className="font-mono font-bold text-primary text-sm">
                    {store.freshnessScore ?? 98.0}%
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted block mb-0.5">On-Hand Stock</span>
                  <span className="font-mono font-bold text-white text-sm">
                    {(store.onHandUnits ?? 0).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted block mb-0.5">AI Camera Nodes</span>
                  <span className="font-mono font-bold text-white text-sm flex items-center gap-1">
                    <Video className="w-3 h-3 text-primary" /> {store.cameraNodes} Nodes
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-text-muted block mb-0.5">Stock Valuation</span>
                  <span className="font-mono font-bold text-primary text-sm">
                    {formatCurrency(store.inventoryValuation ?? 0, currency)}
                  </span>
                </div>
              </div>

              {/* Store Details & Manager / Store Admin info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-text-muted pt-2 border-t border-border/60">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-text-secondary" /> Manager: <strong className="text-white">{store.manager}</strong>
                  </span>
                  {store.adminEmail && (
                    <span className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/25 text-primary-light font-mono text-[10px] flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-primary" /> Admin: {store.adminEmail}
                    </span>
                  )}
                  {store.contactPhone && (
                    <span className="hidden sm:flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-text-secondary" /> {store.contactPhone}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px]">
                  {store.aisles} Aisles · {store.isPrimary ? 'PostgreSQL Edge' : 'Regional Branch'}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  {isActive ? (
                    <span className="px-3 py-1.5 bg-primary/20 text-primary border border-primary/40 font-bold rounded-xl text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Current Active Store
                    </span>
                  ) : canSwitchToStore ? (
                    <button
                      onClick={() => {
                        onSelectActiveStore?.(store);
                        setAlertNotice(`✓ Active store switched to ${store.name} (${store.code})`);
                        setTimeout(() => setAlertNotice(null), 3000);
                      }}
                      className="px-3.5 py-1.5 bg-panel-light hover:bg-panel-light/80 border border-border hover:border-primary/40 text-white font-medium rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Star className="w-3.5 h-3.5 text-amber" /> Set as Active
                    </button>
                  ) : (
                    <span
                      className="px-3 py-1.5 bg-panel-light/40 border border-border/60 text-text-muted rounded-xl text-xs flex items-center gap-1.5 cursor-not-allowed select-none"
                      title="Store Admins can only switch to their assigned branch"
                    >
                      <Lock className="w-3 h-3 text-text-muted" /> Restricted
                    </span>
                  )}

                  {store.isPrimary && onNavigateToInventory && (
                    <button
                      onClick={onNavigateToInventory}
                      className="px-3 py-1.5 bg-panel-light hover:bg-panel-light/80 border border-border text-text-muted hover:text-white rounded-xl text-xs font-medium flex items-center gap-1 transition-colors"
                    >
                      <Box className="w-3.5 h-3.5 text-primary" /> Inventory
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {canEditStore && (
                    <button
                      onClick={() => openEditModal(store)}
                      title="Edit Store Details"
                      className="p-2 rounded-xl bg-panel-light hover:bg-panel-card border border-border hover:border-border-light text-text-muted hover:text-white transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {currentUserRole === 'SUPER_ADMIN' && !store.isPrimary && (
                    <button
                      onClick={() => setDeletingStore(store)}
                      title="Delete Store (HQ Only)"
                      className="p-2 rounded-xl bg-panel-light hover:bg-danger/20 border border-border hover:border-danger/40 text-text-muted hover:text-danger transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredStores.length === 0 && (
        <div className="bg-panel border border-border rounded-2xl p-12 text-center space-y-3">
          <Store className="w-8 h-8 mx-auto text-primary opacity-60" />
          <h4 className="text-sm font-bold text-white">No Matching Store Locations Found</h4>
          <p className="text-xs text-text-muted max-w-sm mx-auto">
            No retail branches match your search criteria. Clear filters or add a new location.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('all');
            }}
            className="px-3 py-1.5 bg-panel-light text-white border border-border rounded-xl text-xs font-medium"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Add Store Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-primary" />
                <h3 className="text-base font-bold text-white">Register New Retail Store</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-text-muted hover:text-white text-xs font-bold"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStore} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Store Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Marina District Mart"
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Store ID / Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. #124"
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-text-muted mb-1 font-medium">Street Address</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="e.g. 742 Evergreen Terrace"
                  className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">City, State</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    placeholder="e.g. San Francisco, CA"
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Store Format</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  >
                    <option value="Supermarket">Supermarket</option>
                    <option value="Express Mart">Express Mart</option>
                    <option value="Produce Center">Produce Center</option>
                    <option value="Cold Storage Hub">Cold Storage Hub</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Operational Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary text-xs"
                  >
                    <option value="Online / Active">Online / Active</option>
                    <option value="Restocking">Restocking</option>
                    <option value="Under Maintenance">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">AI Cameras</label>
                  <input
                    type="number"
                    min="1"
                    max="32"
                    value={formCameras}
                    onChange={(e) => setFormCameras(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Aisles</label>
                  <input
                    type="number"
                    min="1"
                    max="64"
                    value={formAisles}
                    onChange={(e) => setFormAisles(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Store Manager</label>
                  <input
                    type="text"
                    value={formManager}
                    onChange={(e) => {
                      setFormManager(e.target.value);
                      if (!formAdminName || formAdminName === formManager) {
                        setFormAdminName(e.target.value);
                      }
                    }}
                    placeholder="e.g. Jordan Lee"
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Contact Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="e.g. +1 (415) 555-0199"
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Store Admin Manager Account Setup */}
              <div className="bg-panel-light/70 border border-border/80 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-white font-semibold">
                    <ShieldCheck className="w-4 h-4 text-primary" />
                    <span>Store Admin Account (Manager Credentials)</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-primary bg-primary/20 border border-primary/30 px-1.5 py-0.5 rounded">
                    ROLE: STORE_ADMIN
                  </span>
                </div>
                <p className="text-[11px] text-text-muted">
                  Creating this store automatically provisions a dedicated PostgreSQL Store Admin account locked to this location.
                </p>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-text-muted mb-1 font-medium">Manager Login Email *</label>
                    <input
                      type="email"
                      required
                      value={formAdminEmail}
                      onChange={(e) => setFormAdminEmail(e.target.value)}
                      placeholder="manager@freshscan.io"
                      className="w-full bg-panel border border-border rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-text-muted mb-1 font-medium">Initial Password *</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formAdminPassword}
                        onChange={(e) => setFormAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-panel border border-border rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary pr-8"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-border">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-primary hover:bg-primary-hover text-slate-950 font-bold rounded-xl text-xs transition-colors"
                >
                  Confirm & Register Store + Admin
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-panel-light hover:bg-panel-light/80 text-white rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Store Modal */}
      {editingStore && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-primary" />
                <h3 className="text-base font-bold text-white">Edit Store: {editingStore.name}</h3>
              </div>
              <button
                onClick={() => setEditingStore(null)}
                className="text-text-muted hover:text-white text-xs font-bold"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateStore} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Store Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium flex items-center justify-between">
                    <span>Store ID / Code</span>
                    <span className="text-[10px] text-amber flex items-center gap-1 font-mono font-medium">
                      <Lock className="w-2.5 h-2.5" /> Immutable
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      readOnly
                      value={formCode}
                      className="w-full bg-panel/70 border border-border/80 rounded-xl pl-3 pr-8 py-2 text-text-muted font-mono cursor-not-allowed select-none"
                      title="Store ID / Code cannot be changed once created"
                    />
                    <Lock className="w-3.5 h-3.5 text-text-muted/60 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-text-muted mb-1 font-medium">Street Address</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">City, State</label>
                  <input
                    type="text"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Store Format</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  >
                    <option value="Supermarket">Supermarket</option>
                    <option value="Express Mart">Express Mart</option>
                    <option value="Produce Center">Produce Center</option>
                    <option value="Cold Storage Hub">Cold Storage Hub</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Operational Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary text-xs"
                  >
                    <option value="Online / Active">Online / Active</option>
                    <option value="Restocking">Restocking</option>
                    <option value="Under Maintenance">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">AI Cameras</label>
                  <input
                    type="number"
                    min="1"
                    max="32"
                    value={formCameras}
                    onChange={(e) => setFormCameras(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Aisles</label>
                  <input
                    type="number"
                    min="1"
                    max="64"
                    value={formAisles}
                    onChange={(e) => setFormAisles(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Store Manager</label>
                  <input
                    type="text"
                    value={formManager}
                    onChange={(e) => setFormManager(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-text-muted mb-1 font-medium">Contact Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full bg-panel-light border border-border rounded-xl px-3 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-border">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-primary hover:bg-primary-hover text-slate-950 font-bold rounded-xl text-xs transition-colors"
                >
                  Save Store Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingStore(null)}
                  className="px-4 py-2.5 bg-panel-light hover:bg-panel-light/80 text-white rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingStore && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-panel border border-border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-danger">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-bold text-white">Delete Retail Store</h3>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              Are you sure you want to remove <strong className="text-white">{deletingStore.name} ({deletingStore.code})</strong> from the network? Connected AI scanner terminal logs will be archived.
            </p>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleDeleteStore}
                className="flex-1 py-2.5 bg-danger hover:bg-danger/80 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Yes, Delete Store
              </button>
              <button
                onClick={() => setDeletingStore(null)}
                className="px-4 py-2.5 bg-panel-light hover:bg-panel-light/80 text-white rounded-xl text-xs font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
