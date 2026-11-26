import React, { useState, useEffect } from 'react';
import {
  Box,
  Leaf,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  Plus,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ShoppingBag,
  Video,
} from 'lucide-react';
import { MetricCard } from '../components/common/MetricCard';
import { CameraFeedCard } from '../components/common/CameraFeedCard';
import { INITIAL_LANES } from '../mockData';
import { InventoryItem, StoreLocation, CheckoutLane } from '../types/retail';
import { Building2 } from 'lucide-react';
import { formatCurrency, getCurrencyCode } from '../utils/formatters';
import { API_BASE_URL } from '../config';

interface OverviewPageProps {
  activeStore?: StoreLocation;
  currency?: string;
  searchQuery?: string;
  timeRange?: 'today' | '7days' | 'live';
  onNavigateToLanes?: () => void;
  onNavigateToStores?: () => void;
  onNavigateToSpoilage: () => void;
  onNavigateToInventory?: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  activeStore,
  currency,
  searchQuery = '',
  timeRange = 'today',
  onNavigateToLanes,
  onNavigateToStores,
  onNavigateToSpoilage,
  onNavigateToInventory,
}) => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [lanes, setLanes] = useState<CheckoutLane[]>(INITIAL_LANES);
  const [viewMode, setViewMode] = useState<'shelves' | 'lanes'>('shelves');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDbSynced, setIsDbSynced] = useState<boolean>(false);

  const fetchOverviewData = async () => {
    setIsLoading(true);
    try {
      const storeId = activeStore?.id ?? 1;
      const res = await fetch(`${API_BASE_URL}/api/inventory?store_id=${storeId}`);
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
        }
      }
    } catch {
      setIsDbSynced(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverviewData();
  }, [activeStore?.id]);

  // Real-time interval polling when in Live Stream mode
  useEffect(() => {
    if (timeRange === 'live') {
      const interval = setInterval(() => {
        fetchOverviewData();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [timeRange, activeStore?.id]);

  const cleanQuery = searchQuery.trim().toLowerCase();

  const displayedInventory = inventory.filter((item) => {
    if (!cleanQuery) return true;
    return (
      item.name.toLowerCase().includes(cleanQuery) ||
      item.sku.toLowerCase().includes(cleanQuery) ||
      (item.shelfLocation && item.shelfLocation.toLowerCase().includes(cleanQuery)) ||
      (item.category && item.category.toLowerCase().includes(cleanQuery)) ||
      (item.classLabel && item.classLabel.toLowerCase().includes(cleanQuery))
    );
  });

  // Compute live metrics from PostgreSQL database
  const totalOnHand = inventory.reduce((acc, curr) => acc + (curr.onHand || 0), 0);
  const totalSkus = inventory.length;

  const produceItems = inventory.filter(
    (i) =>
      i.category?.toLowerCase() === 'produce' ||
      i.category?.toLowerCase().includes('fruit') ||
      i.category?.toLowerCase().includes('veg') ||
      i.category === 'Spoilage Risk'
  );

  const produceAvgScore =
    produceItems.length > 0
      ? produceItems.reduce((acc, curr) => acc + (curr.freshness || 0), 0) / produceItems.length
      : null;

  const spoiledItems = inventory.filter(
    (i) => i.status === 'Spoiled / Flagged' || i.category === 'Spoilage Risk' || i.freshness < 60
  );

  const spoilagePrevented = spoiledItems.reduce((acc, curr) => acc + curr.onHand, 0);

  const lowStockItems = inventory.filter(
    (i) => i.status === 'Low stock' || (i.onHand <= i.minStock && i.status !== 'Spoiled / Flagged')
  );

  const totalValue = inventory.reduce(
    (acc, curr) => acc + (curr.price || 0) * (curr.onHand || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Shelf Stock"
          value={totalOnHand.toLocaleString()}
          unit="items"
          change={totalOnHand > 0 ? `+${totalOnHand} live on hand` : '0 items'}
          changeType="positive"
          subtext={`Across ${totalSkus} registered SKUs`}
          icon={Box}
        />
        <MetricCard
          title="Produce Quality Score"
          value={produceAvgScore !== null ? `${produceAvgScore.toFixed(1)}%` : '100.0%'}
          unit="Fresh"
          change={produceAvgScore !== null ? (produceAvgScore >= 90 ? 'Optimal' : 'Needs review') : undefined}
          changeType={produceAvgScore !== null && produceAvgScore < 85 ? 'negative' : 'positive'}
          subtext={produceItems.length > 0 ? `Based on ${produceItems.length} scanned produce SKUs` : 'No produce items scanned yet'}
          progressPercent={produceAvgScore !== null ? Math.round(produceAvgScore) : 100}
          icon={Leaf}
        />
        <MetricCard
          title="Spoilage / Quality Risks"
          value={spoilagePrevented.toString()}
          unit="items"
          subtext={
            spoilagePrevented > 0
              ? `${spoilagePrevented} degraded item(s) intercepted`
              : 'Zero active spoilage hazards detected'
          }
          badge={spoilagePrevented > 0 ? 'FLAGGED' : 'ALL CLEAR'}
          icon={AlertTriangle}
        />
        <MetricCard
          title="Total Inventory Valuation"
          value={formatCurrency(totalValue, currency)}
          unit={currency ? getCurrencyCode(currency) : 'USD'}
          subtext={
            lowStockItems.length > 0
              ? `${lowStockItems.length} SKU(s) near reorder threshold`
              : 'All SKU stock levels optimal'
          }
          changeType={lowStockItems.length > 0 ? 'negative' : 'positive'}
          icon={TrendingUp}
        />
      </div>

      {/* Middle Grid: Shelf Inventory & Freshness Hub / Active Vision Lanes + Real-time Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Shelf Inventory & Freshness Hub / Vision Lanes (2 cols) */}
        <div className="lg:col-span-2 bg-panel border border-border rounded-2xl p-6 flex flex-col justify-between shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base font-bold text-white">
                {viewMode === 'shelves' ? 'Shelf Inventory & Freshness Hub' : 'Live Vision Checkout Lanes'}
              </h2>

              {/* Segmented view switcher */}
              <div className="bg-panel-light p-1 rounded-xl border border-border flex items-center gap-1">
                <button
                  onClick={() => setViewMode('shelves')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === 'shelves'
                      ? 'bg-panel-card text-white border border-border-light shadow-sm'
                      : 'text-text-muted hover:text-white'
                  }`}
                >
                  Shelf Hub
                </button>
                <button
                  onClick={() => setViewMode('lanes')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    viewMode === 'lanes'
                      ? 'bg-panel-card text-white border border-border-light shadow-sm'
                      : 'text-text-muted hover:text-white'
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-primary" />
                  Vision Lanes ({lanes.length})
                </button>
              </div>

              {activeStore && (
                <span className="text-[11px] font-mono font-bold text-primary bg-primary/15 border border-primary/30 px-2 py-0.5 rounded">
                  {activeStore.name} ({activeStore.code})
                </span>
              )}
              {timeRange === 'live' && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary border border-primary/30 flex items-center gap-1.5 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Live 5s Polling
                </span>
              )}
              {isDbSynced && (
                <span className="text-[10px] text-text-muted hidden sm:inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-primary" /> Synced with PostgreSQL
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={fetchOverviewData}
                disabled={isLoading}
                title="Refresh database records"
                className="p-1.5 rounded-lg bg-panel-light border border-border hover:border-border-light text-text-muted hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-primary' : ''}`} />
              </button>
              {onNavigateToInventory && (
                <button
                  onClick={onNavigateToInventory}
                  className="px-3 py-1.5 bg-primary hover:bg-primary-hover text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm shadow-primary/20 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Scan Inventory
                </button>
              )}
            </div>
          </div>

          {/* Conditional View: Live Camera Lanes vs Real Inventory Grid */}
          {viewMode === 'lanes' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lanes.map((lane) => (
                <CameraFeedCard
                  key={lane.id}
                  lane={lane}
                  onReviewAlert={() => onNavigateToSpoilage()}
                  onSelectLane={(selectedLane) => {
                    if (selectedLane.status === 'alert') {
                      onNavigateToSpoilage();
                    }
                  }}
                />
              ))}
            </div>
          ) : displayedInventory.length === 0 ? (
            <div className="py-12 text-center bg-panel-light/30 border border-border/60 rounded-xl p-6">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-3 text-primary">
                <Box className="w-6 h-6 opacity-75" />
              </div>
              <h4 className="text-sm font-bold text-white">
                {cleanQuery ? 'No Matching Shelf Items Found' : 'No Shelf Inventory Registered Yet'}
              </h4>
              <p className="text-xs text-text-muted mt-1 max-w-md mx-auto">
                {cleanQuery
                  ? `No inventory items matched "${searchQuery}". Clear your search query to see all items.`
                  : 'Scan produce and shelf items with the YOLO11 live camera or photo scanner in Inventory & Stock to populate real-time shelf telemetry.'}
              </p>
              {onNavigateToInventory && (
                <button
                  onClick={onNavigateToInventory}
                  className="mt-4 px-4 py-2 bg-primary hover:bg-primary-hover text-slate-950 font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Launch Vision Scanner
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {displayedInventory.slice(0, 6).map((item) => {
                const isSpoiled = item.status === 'Spoiled / Flagged';
                const isLow = item.status === 'Low stock';
                const freshScore = item.freshness ?? 95;
                return (
                  <div
                    key={item.id}
                    className="bg-panel-light/60 border border-border/80 hover:border-primary/40 rounded-xl p-4 transition-all space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="font-mono text-text-muted font-semibold">{item.sku}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                            isSpoiled
                              ? 'bg-danger/20 text-danger border-danger/40'
                              : isLow
                              ? 'bg-amber/20 text-amber border-amber/40'
                              : 'bg-primary/15 text-primary border-primary/30'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{item.name}</h4>
                      <p className="text-[11px] text-text-muted mt-0.5">{item.shelfLocation || 'Aisle 1 · Produce'}</p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border/40">
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-text-muted">Freshness</span>
                          <span className="font-mono font-bold text-primary">{freshScore}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                          <div
                            style={{ width: `${freshScore}%` }}
                            className={`h-full rounded-full ${
                              freshScore < 70 ? 'bg-danger' : freshScore < 90 ? 'bg-amber' : 'bg-primary'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-text-muted">
                          On hand: <strong className="text-white font-mono">{item.onHand}</strong>
                        </span>
                        <span className="font-mono font-bold text-white">
                          {formatCurrency(item.price ?? 0, currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Shelf Summary Banner */}
          <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-text-muted">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>{produceItems.length} Produce items</span>
              <span className="text-border">•</span>
              <span>{lowStockItems.length} Low stock</span>
              <span className="text-border">•</span>
              <span>{spoiledItems.length} Flagged</span>
            </span>
            {onNavigateToInventory && (
              <button
                onClick={onNavigateToInventory}
                className="text-primary hover:underline font-semibold flex items-center gap-1 self-start sm:self-auto"
              >
                Manage full inventory →
              </button>
            )}
          </div>
        </div>

        {/* Right Column: AI Spoilage Breakdown & Real-Time Operational Highlights */}
        <div className="space-y-6">
          {/* AI Spoilage & Decay Breakdown Card */}
          <div className="bg-panel border border-border rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Produce Freshness Telemetry</h3>
              <span className="text-xs text-text-muted font-medium">Live</span>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-text-muted">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-primary" /> Fresh
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-danger" /> Quality risk
              </span>
              <span className="ml-auto text-[10px] uppercase font-bold tracking-wider">Fresh / Risk</span>
            </div>

            <div className="space-y-3.5">
              {produceItems.length === 0 ? (
                <div className="py-6 text-center text-text-muted text-xs">
                  <Leaf className="w-6 h-6 mx-auto mb-1.5 text-primary opacity-60" />
                  <p className="font-semibold text-white">No Produce Batches Scanned</p>
                  <p className="text-[11px] mt-0.5">Scanned produce items will appear here with freshness telemetry.</p>
                </div>
              ) : (
                produceItems.map((item) => {
                  const freshPercent = Math.min(100, Math.max(0, item.freshness));
                  const riskPercent = 100 - freshPercent;
                  return (
                    <div key={item.id}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="font-medium text-white">{item.name}</span>
                        <div className="space-x-2 font-mono text-[11px]">
                          <span className="text-primary font-bold">{freshPercent}% Fresh</span>
                          {riskPercent > 0 && (
                            <span className={riskPercent > 20 ? 'text-danger font-semibold' : 'text-amber font-semibold'}>
                              {riskPercent}% Risk
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-2 w-full bg-border rounded-full overflow-hidden flex">
                        <div style={{ width: `${freshPercent}%` }} className="bg-primary h-full rounded-l-full" />
                        {riskPercent > 0 && (
                          <div
                            style={{ width: `${riskPercent}%` }}
                            className={`${riskPercent > 20 ? 'bg-danger' : 'bg-amber'} h-full rounded-r-full`}
                          />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-2 border-t border-border flex justify-between items-center text-[11px] text-text-muted">
              <span>Avg Quality Score: <strong className="text-white">{produceAvgScore !== null ? `${produceAvgScore.toFixed(1)}%` : '100%'}</strong></span>
              <button
                onClick={onNavigateToSpoilage}
                className="text-primary hover:underline font-semibold"
              >
                Inspect quality →
              </button>
            </div>
          </div>

          {/* Operational Highlights & Inventory Alerts */}
          <div className="bg-panel border border-border rounded-2xl p-5 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Shelf & Quality Alerts</h3>
              <span className="flex items-center gap-1.5 text-[11px] text-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                Live Feed
              </span>
            </div>

            <div className="space-y-3">
              {spoiledItems.length > 0 && (
                <div className="flex items-start gap-3 text-xs bg-danger/10 border border-danger/30 rounded-xl p-2.5">
                  <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span className="font-bold text-danger">Spoilage Defect Intercepted</span>
                    <p className="text-white mt-0.5">
                      {spoiledItems.map((s) => `${s.name} (${s.onHand} units)`).join(', ')} flagged for removal.
                    </p>
                  </div>
                </div>
              )}

              {lowStockItems.length > 0 && (
                <div className="flex items-start gap-3 text-xs bg-amber/10 border border-amber/30 rounded-xl p-2.5">
                  <Clock className="w-4 h-4 text-amber shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span className="font-bold text-amber">Replenishment Alert</span>
                    <p className="text-white mt-0.5">
                      {lowStockItems.length} SKU(s) below reorder threshold ({lowStockItems.map((l) => l.name).join(', ')}).
                    </p>
                  </div>
                </div>
              )}

              {inventory.length > 0 && spoiledItems.length === 0 && (
                <div className="flex items-start gap-3 text-xs bg-primary/10 border border-primary/20 rounded-xl p-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span className="font-bold text-primary">All Quality Gates Clear</span>
                    <p className="text-text-secondary mt-0.5">
                      {totalOnHand} shelf units meet strict retail freshness standards.
                    </p>
                  </div>
                </div>
              )}

              {inventory.length === 0 && (
                <div className="py-4 text-center text-xs text-text-muted">
                  <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-primary opacity-60" />
                  <p className="text-white font-medium">All Systems Operational</p>
                  <p className="text-[11px] mt-0.5">Ready for initial shelf batch scans.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Table: Recent Shelf Batches & Stock Telemetry */}
      <div className="bg-panel border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-white">Recent Shelf Batches & Stock Records</h2>
            <span className="text-xs font-mono text-text-muted bg-panel-light border border-border px-2.5 py-0.5 rounded-lg">
              {totalOnHand} units on hand
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchOverviewData}
              disabled={isLoading}
              className="px-3 py-1.5 bg-panel-light border border-border hover:border-border-light text-white rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-primary' : 'text-text-muted'}`} /> Refresh
            </button>
            {onNavigateToInventory && (
              <button
                onClick={onNavigateToInventory}
                className="px-3 py-1.5 bg-panel-light border border-border hover:border-border-light text-white rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-primary" /> Add Batch
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] text-text-muted font-bold uppercase tracking-wider">
                <th className="py-3 px-3">SKU</th>
                <th className="py-3 px-3">Item Name</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Shelf Location</th>
                <th className="py-3 px-3">Freshness</th>
                <th className="py-3 px-3">On Hand</th>
                <th className="py-3 px-3">Unit Price</th>
                <th className="py-3 px-3">Stock Value</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {displayedInventory.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-primary opacity-60" />
                    <p className="text-sm font-bold text-white">
                      {cleanQuery ? 'No Matching Inventory Found' : 'No Inventory Batches Registered'}
                    </p>
                    <p className="text-xs text-text-muted mt-1 max-w-md mx-auto">
                      {cleanQuery
                        ? `No items match "${searchQuery}". Clear your search query to see all shelf inventory.`
                        : 'Scan produce or shelf items in Inventory & Stock to record real-time counts, freshness scores, and valuation in PostgreSQL.'}
                    </p>
                  </td>
                </tr>
              ) : (
                displayedInventory.map((item) => {
                  const isSpoiled = item.status === 'Spoiled / Flagged';
                  const isLow = item.status === 'Low stock';
                  const itemValue = (item.price ?? 0) * (item.onHand ?? 0);
                  const freshScore = item.freshness ?? 95;

                  return (
                    <tr key={item.id} className="hover:bg-panel-light/40 transition-colors">
                      <td className="py-3.5 px-3 font-mono font-semibold text-text-muted">
                        {item.sku}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-white">
                        {item.name}
                        {item.classLabel && (
                          <span className="block text-[10px] font-mono text-text-muted font-normal">
                            class: {item.classLabel}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-text-secondary font-medium">
                        {item.category}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="bg-panel-light border border-border font-mono px-2 py-0.5 rounded text-white text-[11px]">
                          {item.shelfLocation || 'Aisle 1 · Produce'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-border rounded-full overflow-hidden">
                            <div
                              style={{ width: `${freshScore}%` }}
                              className={`h-full rounded-full ${
                                freshScore < 70 ? 'bg-danger' : freshScore < 90 ? 'bg-amber' : 'bg-primary'
                              }`}
                            />
                          </div>
                          <span className="font-mono text-[11px] font-bold text-primary">
                            {freshScore}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono font-bold text-white">
                        {item.onHand}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-white">
                        {formatCurrency(item.price ?? 0, currency)}
                      </td>
                      <td className="py-3.5 px-3 font-mono font-bold text-primary">
                        {formatCurrency(itemValue, currency)}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            isSpoiled
                              ? 'bg-danger/20 text-danger border-danger/40'
                              : isLow
                              ? 'bg-amber/20 text-amber border-amber/40'
                              : 'bg-primary/15 text-primary border-primary/30'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSpoiled ? 'bg-danger' : isLow ? 'bg-amber' : 'bg-primary'
                            }`}
                          />
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        {onNavigateToInventory && (
                          <button
                            onClick={onNavigateToInventory}
                            className="text-primary hover:underline font-semibold text-[11px] inline-flex items-center gap-1"
                          >
                            Manage <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-text-muted">
          <span>
            {displayedInventory.length === 0
              ? '0 inventory items matching'
              : `Showing ${displayedInventory.length} of ${inventory.length} registered SKUs`}
          </span>
          {onNavigateToInventory && (
            <button
              onClick={onNavigateToInventory}
              className="text-primary hover:underline font-semibold flex items-center gap-1"
            >
              View complete stock table →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
