import React, { useState, useEffect } from 'react';
import {
  Package,
  AlertCircle,
  Clock,
  CheckCircle2,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertTriangle,
  X,
  Tag,
  Building2,
  Download,
} from 'lucide-react';
import { MetricCard } from '../components/common/MetricCard';
import { CustomDropdown, DropdownOption } from '../components/common/CustomDropdown';
import { VisionInventoryScanner, DetectedBatchItem } from '../components/common/VisionInventoryScanner';
import { INITIAL_INVENTORY } from '../mockData';
import { InventoryItem, StoreLocation } from '../types/retail';
import { formatCurrency, getCurrencySymbol, getCurrencyCode } from '../utils/formatters';
import { API_BASE_URL } from '../config';

interface InventoryPageProps {
  activeStore?: StoreLocation;
  currency?: string;
  searchQuery?: string;
  onNavigateToStores?: () => void;
}

export const InventoryPage: React.FC<InventoryPageProps> = ({
  activeStore,
  currency,
  searchQuery = '',
  onNavigateToStores,
}) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDbSynced, setIsDbSynced] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [newPrice, setNewPrice] = useState<string>('');
  const [isSavingPrice, setIsSavingPrice] = useState<boolean>(false);

  const handleOpenPriceModal = (item: InventoryItem) => {
    setEditingItem(item);
    setNewPrice(item.price !== undefined ? item.price.toFixed(2) : '0.00');
  };

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const parsedPrice = parseFloat(newPrice);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      alert('Please enter a valid non-negative price');
      return;
    }

    setIsSavingPrice(true);
    const numericId = parseInt(editingItem.id.replace('inv-', ''), 10);

    try {
      if (!isNaN(numericId)) {
        await fetch(`${API_BASE_URL}/api/inventory/${numericId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ unit_price: parsedPrice }),
        });
      }
    } catch {
      // Offline fallback
    }

    setInventory((prev) =>
      prev.map((item) =>
        item.id === editingItem.id ? { ...item, price: parsedPrice } : item
      )
    );

    setActionNotice(`Price updated for ${editingItem.name}: ${formatCurrency(parsedPrice, currency)}`);
    setTimeout(() => setActionNotice(null), 4000);
    setIsSavingPrice(false);
    setEditingItem(null);
  };

  const handleApplyDetections = async (detectedItems: DetectedBatchItem[]) => {
    setIsLoading(true);
    let totalAdded = 0;
    for (const det of detectedItems) {
      totalAdded += det.count;
    }

    const currentStoreId = Number(activeStore?.id || 1);

    try {
      const payload = {
        store_id: currentStoreId,
        items: detectedItems.map((det) => ({
          class_label: det.classLabel,
          name: det.displayName,
          category: det.category,
          count: det.count,
          freshness: det.freshness,
          is_rotten: det.isRotten,
          unit_price: det.unitPrice !== undefined ? det.unitPrice : 0,
          shelf_location: det.isRotten ? 'Write-off Bin' : 'Aisle 1 · Produce',
        })),
      };

      const res = await fetch(`${API_BASE_URL}/api/inventory/batch-scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const mapped: InventoryItem[] = data.map((d: any) => ({
            id: `inv-${d.id}`,
            storeId: d.store_id,
            sku: d.sku,
            name: d.name,
            classLabel: d.class_label,
            category: d.category,
            onHand: d.on_hand,
            minStock: d.min_stock,
            freshness: d.freshness_score,
            price: Number(d.unit_price),
            shelfLocation: d.shelf_location,
            status: d.status as any,
          }));
          setInventory(mapped);
          setIsDbSynced(true);
          setActionNotice(`✓ Applied +${totalAdded} items to ${activeStore?.name || 'Store'}! Saved in PostgreSQL database.`);
          setTimeout(() => setActionNotice(null), 5000);
          return;
        }
      }
      throw new Error('Batch sync failed');
    } catch {
      // Offline fallback: accumulate locally
      const updated = [...inventory];
      for (const det of detectedItems) {
        const index = updated.findIndex(
          (inv) => inv.classLabel?.toLowerCase() === det.classLabel.toLowerCase()
        );
        if (index !== -1) {
          const item = updated[index];
          const newOnHand = item.onHand + det.count;
          updated[index] = {
            ...item,
            onHand: newOnHand,
            price: det.unitPrice !== undefined && det.unitPrice > 0 ? det.unitPrice : item.price,
            status: det.isRotten ? 'Spoiled / Flagged' : newOnHand <= item.minStock ? 'Low stock' : 'In stock',
            freshness: det.freshness,
          };
        } else {
          updated.push({
            id: `inv-local-${Date.now()}-${det.classLabel}`,
            storeId: currentStoreId,
            sku: `SKU-${det.classLabel.toUpperCase()}`,
            name: det.displayName,
            classLabel: det.classLabel,
            category: det.category,
            onHand: det.count,
            minStock: 20,
            freshness: det.freshness,
            price: det.unitPrice ?? 0,
            shelfLocation: det.isRotten ? 'Write-off Bin' : 'Aisle 1',
            status: det.isRotten ? 'Spoiled / Flagged' : det.count <= 20 ? 'Low stock' : 'In stock',
          });
        }
      }
      setInventory(updated);
      setActionNotice(`Applied +${totalAdded} detected items to local inventory view.`);
      setTimeout(() => setActionNotice(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDbInventory = (storeId?: number | string) => {
    setIsLoading(true);
    const targetStoreId = storeId !== undefined ? storeId : (activeStore?.id ?? 1);
    fetch(`${API_BASE_URL}/api/inventory?store_id=${targetStoreId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch from backend');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped: InventoryItem[] = data.map((d: any) => ({
            id: `inv-${d.id}`,
            storeId: d.store_id,
            sku: d.sku,
            name: d.name,
            classLabel: d.class_label,
            category: d.category,
            onHand: d.on_hand,
            minStock: d.min_stock,
            freshness: d.freshness_score,
            price: Number(d.unit_price),
            shelfLocation: d.shelf_location,
            status: d.status as any,
          }));
          setInventory(mapped);
          setIsDbSynced(true);
        }
      })
      .catch(() => {
        setIsDbSynced(false);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchDbInventory(activeStore?.id);
  }, [activeStore?.id]);

  useEffect(() => {
    if (searchQuery !== undefined) {
      setSearchTerm(searchQuery);
    }
  }, [searchQuery]);

  const handleExportCsv = () => {
    if (inventory.length === 0) {
      alert('No inventory items to export.');
      return;
    }
    const headers = [
      'SKU',
      'Name',
      'Class Label',
      'Category',
      'On Hand',
      'Min Stock',
      'Freshness (%)',
      'Unit Price',
      'Total Valuation',
      'Shelf Location',
      'Status',
    ];
    const rows = inventory.map((item) => [
      `"${item.sku.replace(/"/g, '""')}"`,
      `"${item.name.replace(/"/g, '""')}"`,
      `"${(item.classLabel || '').replace(/"/g, '""')}"`,
      `"${(item.category || '').replace(/"/g, '""')}"`,
      item.onHand,
      item.minStock,
      item.freshness,
      item.price !== undefined ? item.price.toFixed(2) : '0.00',
      item.price !== undefined ? (item.price * item.onHand).toFixed(2) : '0.00',
      `"${(item.shelfLocation || '').replace(/"/g, '""')}"`,
      `"${item.status.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const storeCode = activeStore?.code ? activeStore.code.replace(/[^a-zA-Z0-9]/g, '') : 'all';
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute('download', `FreshScan_Inventory_Report_${storeCode}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredInventory = inventory.filter((item) => {
    const q = (searchTerm || '').trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      (item.shelfLocation ? item.shelfLocation.toLowerCase().includes(q) : false) ||
      (item.classLabel ? item.classLabel.toLowerCase().includes(q) : false);
    const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  const handleAction = (message: string) => {
    setActionNotice(message);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const totalSkus = inventory.length;
  const lowStockCount = inventory.filter((i) => i.status === 'Low stock').length;
  const spoilageCount = inventory.filter((i) => i.status === 'Spoiled / Flagged').length;

  // Dynamic Category Freshness Index calculations based on actual inventory
  const produceItems = inventory.filter((i) => i.category === 'Produce');
  const dairyItems = inventory.filter((i) => i.category === 'Dairy & Eggs');
  const hardwareItems = inventory.filter((i) => i.category === 'Hardware & Non-Food' || i.category === 'Packaging & General');
  const spoilageItems = inventory.filter((i) => i.status === 'Spoiled / Flagged' || i.category === 'Spoilage Risk');

  const produceAvgFreshness = produceItems.length > 0
    ? Math.round((produceItems.reduce((sum, i) => sum + i.freshness, 0) / produceItems.length) * 10) / 10
    : null;

  const dairyAvgFreshness = dairyItems.length > 0
    ? Math.round((dairyItems.reduce((sum, i) => sum + i.freshness, 0) / dairyItems.length) * 10) / 10
    : null;

  const hardwareAvgFreshness = hardwareItems.length > 0
    ? Math.round((hardwareItems.reduce((sum, i) => sum + i.freshness, 0) / hardwareItems.length) * 10) / 10
    : null;

  const spoilageFlaggedCount = spoilageItems.length;
  const spoilagePct = totalSkus > 0 ? Math.round((spoilageFlaggedCount / totalSkus) * 1000) / 10 : 0;

  const categoryOptions: DropdownOption[] = [
    { value: 'all', label: 'All categories', badge: totalSkus },
    { value: 'Produce', label: 'Produce', badge: inventory.filter((i) => i.category === 'Produce').length },
    { value: 'Spoilage Risk', label: 'Spoilage Risk', badge: inventory.filter((i) => i.category === 'Spoilage Risk').length },
    { value: 'Dairy & Eggs', label: 'Dairy & Eggs', badge: inventory.filter((i) => i.category === 'Dairy & Eggs').length },
    { value: 'Hardware & Non-Food', label: 'Hardware & Non-Food', badge: inventory.filter((i) => i.category === 'Hardware & Non-Food').length },
    { value: 'Packaging & General', label: 'Packaging & General', badge: inventory.filter((i) => i.category === 'Packaging & General').length },
  ];

  const statusOptions: DropdownOption[] = [
    { value: 'all', label: 'All stock statuses', badge: totalSkus },
    { value: 'In stock', label: 'In stock', badge: inventory.filter((i) => i.status === 'In stock').length },
    { value: 'Low stock', label: 'Low stock', badge: lowStockCount },
    { value: 'Spoiled / Flagged', label: 'Spoiled / Flagged', badge: spoilageCount },
  ];

  return (
    <div className="space-y-6">
      {/* Active Store Context Indicator */}
      <div className="bg-panel border border-border rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">Viewing Inventory For:</span>
              <strong className="text-sm font-bold text-white">{activeStore?.name || 'Downtown Supermarket'}</strong>
              <span className="text-xs font-mono font-bold text-primary bg-primary/15 border border-primary/30 px-2 py-0.5 rounded">
                {activeStore?.code || '#104'}
              </span>
            </div>
            <p className="text-[11px] text-text-muted mt-0.5">
              {activeStore?.address || '452 Market St'}, {activeStore?.city || 'San Francisco, CA'} · Ingested scans & additions map directly to this store
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => fetchDbInventory(activeStore?.id)}
            disabled={isLoading}
            className="px-3 py-1.5 bg-panel-light hover:bg-panel-card border border-border text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-primary' : 'text-text-muted'}`} />
            Refresh
          </button>
          {onNavigateToStores && (
            <button
              onClick={onNavigateToStores}
              className="px-3 py-1.5 bg-primary/15 hover:bg-primary/25 border border-primary/40 text-primary-light text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
            >
              Switch Store →
            </button>
          )}
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Vision SKUs"
          value={String(totalSkus)}
          subtext={`${totalSkus} registered SKUs`}
          icon={Package}
        />
        <MetricCard
          title="Low-stock alerts"
          value={String(lowStockCount)}
          subtext="Items below reorder minimum"
          changeType={lowStockCount > 0 ? "negative" : "neutral"}
          icon={AlertCircle}
        />
        <MetricCard
          title="Spoilage / Flagged"
          value={String(spoilageCount)}
          subtext="Rotten & quality write-offs"
          changeType={spoilageCount > 0 ? "negative" : "neutral"}
          icon={Clock}
        />
        <MetricCard
          title="Stock accuracy"
          value="99.4%"
          change="+0.8%"
          changeType="positive"
          subtext={isDbSynced ? "Live synced with PostgreSQL db" : "Synced with retail cache"}
          icon={CheckCircle2}
        />
      </div>

      {actionNotice && (
        <div className="bg-primary/20 border border-primary/40 text-primary-light px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>✓ {actionNotice}</span>
          <button onClick={() => setActionNotice(null)} className="text-white hover:underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock Inventory Table (2 cols) */}
        <div className="lg:col-span-2 bg-panel border border-border rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-bold text-white">Stock inventory</h2>
              <span className="text-xs font-mono text-text-muted bg-panel-light border border-border px-2 py-0.5 rounded-lg">
                {totalSkus} SKUs
              </span>
              {isDbSynced && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/15 text-primary border border-primary/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  PostgreSQL Live
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="px-2.5 py-1 rounded-xl bg-panel-light hover:bg-panel-light/80 border border-border hover:border-border-light text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Export stock inventory to CSV"
              >
                <Download className="w-3 h-3 text-text-muted" /> Export CSV
              </button>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-xl bg-primary/15 text-primary border border-primary/30 flex items-center gap-1.5 shadow-sm shadow-primary/20">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                Vision AI Scanner Active
              </span>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="relative sm:col-span-1">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, class label, or SKU..."
                className="w-full bg-panel-light border border-border text-white text-xs rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-primary transition-colors placeholder:text-text-muted"
              />
            </div>

            <CustomDropdown
              options={categoryOptions}
              value={categoryFilter}
              onChange={setCategoryFilter}
              placeholder="Category filter"
            />

            <CustomDropdown
              options={statusOptions}
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="Status filter"
            />
          </div>

          {/* Table */}
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] text-text-muted font-bold uppercase tracking-wider">
                  <th className="py-3 px-3">Product / SKU</th>
                  <th className="py-3 px-3">Detection Class</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3">On Hand</th>
                  <th className="py-3 px-3">Freshness</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center">
                      <Package className="w-8 h-8 mx-auto mb-2 opacity-30 text-text-muted" />
                      <p className="text-white font-medium text-sm">No inventory items found</p>
                      <p className="text-text-muted text-xs mt-1">
                        {searchTerm || categoryFilter !== 'all' || statusFilter !== 'all'
                          ? 'Try clearing your search or filter criteria.'
                          : 'The inventory is currently empty. Ready for new items.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const isLow = item.status === 'Low stock';
                    const isSpoiled = item.status === 'Spoiled / Flagged';
                    return (
                      <tr key={item.id} className="hover:bg-panel-light/40 transition-colors">
                        <td className="py-3 px-3">
                          <p className="font-bold text-white flex items-center gap-1.5">
                            {item.name}
                            {isSpoiled && (
                              <AlertTriangle className="w-3.5 h-3.5 text-danger shrink-0" />
                            )}
                          </p>
                          <p className="font-mono text-[10px] text-text-muted mt-0.5">{item.sku}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-panel-light font-mono text-[10px] text-text-secondary border border-border">
                            {item.classLabel || item.name.toLowerCase()}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-text-secondary font-medium">
                          {item.category || 'Produce'}
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <button
                            type="button"
                            onClick={() => handleOpenPriceModal(item)}
                            className="text-primary hover:text-primary-light font-bold hover:underline flex items-center gap-1 cursor-pointer group"
                            title="Click to edit retail price"
                          >
                            <span>{item.price !== undefined ? formatCurrency(item.price, currency) : formatCurrency(0, currency)}</span>
                            <Tag className="w-2.5 h-2.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                          </button>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-white">
                          <span className={isSpoiled ? 'text-danger' : isLow ? 'text-amber' : 'text-white'}>
                            {item.onHand}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`font-mono font-bold ${
                              item.freshness >= 90
                                ? 'text-primary'
                                : item.freshness >= 50
                                ? 'text-amber'
                                : 'text-danger'
                            }`}
                          >
                            {item.freshness}%
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase whitespace-nowrap ${
                              isSpoiled
                                ? 'bg-danger/20 text-danger border border-danger/40'
                                : isLow
                                ? 'bg-amber/20 text-amber border border-amber/40'
                                : 'bg-primary/15 text-primary border border-primary/30'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleOpenPriceModal(item)}
                            className="px-2.5 py-1 rounded-lg bg-panel-light hover:bg-panel border border-border hover:border-border-light text-white font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                            title="Change Price Only"
                          >
                            <Tag className="w-3 h-3 text-primary" />
                            Manage <ArrowRight className="w-3 h-3 text-primary" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Sync & Pagination Footer */}
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between text-xs text-text-muted gap-2">
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${isDbSynced ? 'bg-primary' : 'bg-primary/60'}`} />
              <span>Vision inventory: {filteredInventory.length} of {totalSkus} SKUs displayed</span>
              <span className="text-border">•</span>
              <span>Next cycle count: Today, 18:00</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 font-mono text-xs">
                <button className="p-1 hover:text-white text-text-muted">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 py-0.5 rounded bg-panel-light text-white font-bold">1</span>
                <button className="p-1 hover:text-white text-text-muted">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Vision Inventory Scanner & Coverage */}
        <div className="space-y-6">
          {/* Vision Inventory Scanner (Live Camera & Photo Detect) */}
          <VisionInventoryScanner
            onApplyDetections={handleApplyDetections}
            inventoryList={inventory}
            currency={currency}
          />

          {/* Freshness Coverage Meters */}
          <div className="bg-panel border border-border rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Category freshness index</h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-panel-light text-text-muted border border-border">
                {totalSkus} SKUs Live
              </span>
            </div>

            <div className="space-y-3.5">
              {/* Fresh Produce */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-text-secondary flex items-center gap-1.5">
                    Fresh Produce
                    <span className="text-[10px] font-mono text-text-muted">({produceItems.length} SKUs)</span>
                  </span>
                  <span className={`font-mono font-bold ${produceAvgFreshness === null ? 'text-text-muted' : produceAvgFreshness >= 90 ? 'text-primary' : produceAvgFreshness >= 60 ? 'text-amber' : 'text-danger'}`}>
                    {produceAvgFreshness !== null ? `${produceAvgFreshness.toFixed(1)}%` : 'No items'}
                  </span>
                </div>
                <div className="w-full bg-panel-light h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${produceAvgFreshness === null ? 'bg-transparent' : produceAvgFreshness >= 90 ? 'bg-primary' : produceAvgFreshness >= 60 ? 'bg-amber' : 'bg-danger'}`}
                    style={{ width: produceAvgFreshness !== null ? `${produceAvgFreshness}%` : '0%' }}
                  />
                </div>
              </div>

              {/* Dairy & Eggs */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-text-secondary flex items-center gap-1.5">
                    Dairy & Eggs
                    <span className="text-[10px] font-mono text-text-muted">({dairyItems.length} SKUs)</span>
                  </span>
                  <span className={`font-mono font-bold ${dairyAvgFreshness === null ? 'text-text-muted' : dairyAvgFreshness >= 90 ? 'text-primary' : dairyAvgFreshness >= 60 ? 'text-amber' : 'text-danger'}`}>
                    {dairyAvgFreshness !== null ? `${dairyAvgFreshness.toFixed(1)}%` : 'No items'}
                  </span>
                </div>
                <div className="w-full bg-panel-light h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${dairyAvgFreshness === null ? 'bg-transparent' : dairyAvgFreshness >= 90 ? 'bg-primary' : dairyAvgFreshness >= 60 ? 'bg-amber' : 'bg-danger'}`}
                    style={{ width: dairyAvgFreshness !== null ? `${dairyAvgFreshness}%` : '0%' }}
                  />
                </div>
              </div>

              {/* Hardware & General */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-text-secondary flex items-center gap-1.5">
                    Hardware & General
                    <span className="text-[10px] font-mono text-text-muted">({hardwareItems.length} SKUs)</span>
                  </span>
                  <span className={`font-mono font-bold ${hardwareAvgFreshness === null ? 'text-text-muted' : hardwareAvgFreshness >= 90 ? 'text-primary' : hardwareAvgFreshness >= 60 ? 'text-amber' : 'text-danger'}`}>
                    {hardwareAvgFreshness !== null ? `${hardwareAvgFreshness.toFixed(1)}%` : 'No items'}
                  </span>
                </div>
                <div className="w-full bg-panel-light h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${hardwareAvgFreshness === null ? 'bg-transparent' : hardwareAvgFreshness >= 90 ? 'bg-primary' : hardwareAvgFreshness >= 60 ? 'bg-amber' : 'bg-danger'}`}
                    style={{ width: hardwareAvgFreshness !== null ? `${hardwareAvgFreshness}%` : '0%' }}
                  />
                </div>
              </div>

              {/* Spoilage Risk Detection */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-text-secondary">Spoilage Risk Detection</span>
                  <span className={`font-mono font-bold ${spoilageFlaggedCount === 0 ? 'text-primary' : 'text-danger'}`}>
                    {spoilageFlaggedCount === 0
                      ? '0 Items Flagged · All Clear'
                      : `${spoilageFlaggedCount} ${spoilageFlaggedCount === 1 ? 'Item' : 'Items'} Flagged (${spoilagePct.toFixed(1)}%)`}
                  </span>
                </div>
                <div className="w-full bg-panel-light h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${spoilageFlaggedCount === 0 ? 'bg-primary/30' : 'bg-danger'}`}
                    style={{ width: spoilageFlaggedCount === 0 ? '100%' : `${Math.max(10, Math.min(100, spoilagePct))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Manage Price Only Modal Dialog */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-panel border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl shadow-black/90 space-y-5 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-border/70 pb-3.5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Manage Retail Price
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-primary/15 text-primary border border-primary/30">
                    Price Only
                  </span>
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Update customer checkout and kiosk scanning price.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-text-muted hover:text-white p-1.5 rounded-lg hover:bg-panel-light transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Read-Only Product Summary */}
            <div className="bg-panel-light border border-border/70 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">{editingItem.name}</span>
                  <span className="text-[10px] font-mono text-text-muted">{editingItem.sku}</span>
                </div>
                <span className="px-2 py-0.5 rounded font-mono text-[10px] text-primary bg-primary/10 border border-primary/20">
                  {editingItem.classLabel || editingItem.name.toLowerCase()}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] pt-2 border-t border-border/40 font-mono">
                <div>
                  <span className="block text-[10px] text-text-muted uppercase">Category</span>
                  <span className="text-white truncate block">{editingItem.category}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-text-muted uppercase">On Hand</span>
                  <span className="text-white">{editingItem.onHand} units</span>
                </div>
                <div>
                  <span className="block text-[10px] text-text-muted uppercase">Current Price</span>
                  <span className="text-primary font-bold">
                    {editingItem.price !== undefined ? formatCurrency(editingItem.price, currency) : formatCurrency(0, currency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Price Edit Form */}
            <form onSubmit={handleSavePrice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                  New Retail Price ({currency ? getCurrencyCode(currency) : 'USD'} {currency ? getCurrencySymbol(currency) : '$'})
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-text-muted">
                    {currency ? getCurrencySymbol(currency) : '$'}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    autoFocus
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-panel-light border border-border text-white text-base font-bold font-mono rounded-xl pl-8 pr-4 py-2.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition-colors"
                    placeholder="0.00"
                  />
                </div>
                <div className="mt-2.5 p-2.5 rounded-lg bg-panel-light/60 border border-border/60 flex items-start gap-2">
                  <Tag className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                  <p className="text-[11px] text-text-muted leading-tight">
                    <strong className="text-white font-medium">Terminal rule:</strong> Only unit price can be changed here. Stock quantity and YOLO vision classifications are managed automatically by vision kiosks.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-panel-light border border-border hover:border-border-light text-text-muted hover:text-white text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingPrice}
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm shadow-primary/30"
                >
                  {isSavingPrice ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Price'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
