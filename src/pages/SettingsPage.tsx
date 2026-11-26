import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Check,
  Sliders,
  Cpu,
  Layers,
  ArrowRight,
  Sparkles,
  Clock,
  Coins,
  Lock,
  UploadCloud,
  Trash2,
  Building2,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';
import { INITIAL_SETTINGS } from '../mockData';
import { StoreSettings, StoreLocation } from '../types/retail';
import { CustomDropdown } from '../components/common/CustomDropdown';
import { API_BASE_URL } from '../config';
import {
  ALL_CURRENCIES,
  ALL_TIMEZONES,
  ALL_TIME_FORMATS,
  formatCurrency,
  formatLiveDateTimeString,
} from '../utils/formatters';

interface SettingsPageProps {
  settings?: StoreSettings;
  onSaveSettings?: (newSettings: StoreSettings) => void;
  activeStore?: StoreLocation;
  onStoreUpdated?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings: initialSettings,
  onSaveSettings,
  activeStore,
  onStoreUpdated,
}) => {
  const [settings, setSettings] = useState<StoreSettings>(initialSettings || INITIAL_SETTINGS);
  const [activeTab, setActiveTab] = useState<'store_ai' | 'devices' | 'team' | 'notifications' | 'integrations' | 'audit'>('store_ai');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [currentLogoUrl, setCurrentLogoUrl] = useState<string | null>(
    activeStore?.logoUrl || initialSettings?.logoUrl || null
  );

  useEffect(() => {
    setCurrentLogoUrl(activeStore?.logoUrl || initialSettings?.logoUrl || null);
  }, [activeStore?.logoUrl, initialSettings?.logoUrl]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP, or SVG).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size exceeds 5MB limit. Please choose a smaller image.');
      return;
    }

    const storeId = activeStore?.id ?? 1;
    setIsUploadingLogo(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE_URL}/api/stores/${storeId}/upload-logo`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        const fullLogoUrl = data.logo_url
          ? (data.logo_url.startsWith('http') ? data.logo_url : `${API_BASE_URL}${data.logo_url}`)
          : null;
        setCurrentLogoUrl(fullLogoUrl);
        const updated = { ...settings, logoUrl: fullLogoUrl };
        setSettings(updated);
        onSaveSettings?.(updated);
        onStoreUpdated?.();
        setSaveNotice(`✓ Unique store logo uploaded and saved to PostgreSQL for ${activeStore?.name || 'Store'}!`);
        setTimeout(() => setSaveNotice(null), 4000);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(`Failed to upload logo: ${err.detail || 'Server error'}`);
      }
    } catch (err: any) {
      alert(`Network error uploading logo: ${err.message}`);
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveLogo = async () => {
    const storeId = activeStore?.id ?? 1;
    setIsUploadingLogo(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/stores/${storeId}/logo`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCurrentLogoUrl(null);
        const updated = { ...settings, logoUrl: null };
        setSettings(updated);
        onSaveSettings?.(updated);
        onStoreUpdated?.();
        setSaveNotice(`✓ Custom logo removed for ${activeStore?.name || 'Store'}. Default mark restored.`);
        setTimeout(() => setSaveNotice(null), 3000);
      } else {
        alert('Failed to remove logo.');
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setIsUploadingLogo(false);
    }
  };

  useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
    }
  }, [initialSettings]);

  const handleSave = () => {
    onSaveSettings?.(settings);
    setSaveNotice('Settings successfully saved and reflected across all stores, kiosks, and metrics.');
    setTimeout(() => setSaveNotice(null), 4000);
  };

  const handleDiscard = () => {
    const fallback = initialSettings || INITIAL_SETTINGS;
    setSettings(fallback);
    onSaveSettings?.(fallback);
    setSaveNotice('Changes discarded.');
    setTimeout(() => setSaveNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Settings Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('store_ai')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'store_ai'
                ? 'bg-primary/20 text-primary-light border border-primary/30 shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Store & AI
          </button>
          <button
            onClick={() => setActiveTab('devices')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'devices'
                ? 'bg-primary/20 text-primary-light border border-primary/30 shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Devices
          </button>
          <button
            onClick={() => setActiveTab('team')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'team'
                ? 'bg-primary/20 text-primary-light border border-primary/30 shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Team & access
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'notifications'
                ? 'bg-primary/20 text-primary-light border border-primary/30 shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Notifications
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'integrations'
                ? 'bg-primary/20 text-primary-light border border-primary/30 shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Integrations
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'audit'
                ? 'bg-primary/20 text-primary-light border border-primary/30 shadow-sm'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Audit log
          </button>
        </div>

        <span className="text-[11px] text-text-muted font-mono">
          Last updated by Alex Morgan · 13:45
        </span>
      </div>

      {saveNotice && (
        <div className="bg-primary/20 border border-primary/40 text-primary-light px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between animate-fadeIn">
          <span>✓ {saveNotice}</span>
          <button onClick={() => setSaveNotice(null)} className="text-white hover:underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-Column Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Store Config & Shifts (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Store Brand & Custom Logo Card */}
          <div className="bg-panel border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  Store Brand & Custom Logo
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      currentLogoUrl
                        ? 'bg-primary/15 text-primary border-primary/30'
                        : 'bg-panel-light text-text-muted border-border'
                    }`}
                  >
                    {currentLogoUrl ? 'Custom Logo Active' : 'Default Mark'}
                  </span>
                </h3>
                <p className="text-[11px] text-text-muted mt-0.5">
                  Upload a unique official brand logo for {activeStore?.name || settings.storeName}. Displayed on vision kiosks, store headers, and customer receipts.
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-primary/15 text-primary border border-primary/30 font-mono">
                {activeStore?.code || `#${settings.storeId}`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Logo Preview (5 cols) */}
              <div className="sm:col-span-5 bg-panel-light border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden group">
                <div className="w-24 h-24 rounded-2xl bg-panel border-2 border-border/80 flex items-center justify-center overflow-hidden shadow-lg p-2 relative">
                  {currentLogoUrl ? (
                    <img
                      src={currentLogoUrl}
                      alt="Store Logo"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-text-muted">
                      <Building2 className="w-8 h-8 text-primary/70 mb-1" />
                      <span className="text-[10px] font-mono uppercase tracking-wider font-bold">No Custom Logo</span>
                    </div>
                  )}
                </div>

                <div className="mt-3">
                  <p className="text-xs font-bold text-white">
                    {currentLogoUrl ? `${activeStore?.name || settings.storeName}` : 'Default System Mark'}
                  </p>
                  <p className="text-[10px] text-text-muted mt-0.5 font-mono">
                    {currentLogoUrl ? 'Active on all kiosks & reports' : 'Upload PNG, JPG, WebP, SVG'}
                  </p>
                </div>

                {currentLogoUrl && (
                  <button
                    type="button"
                    disabled={isUploadingLogo}
                    onClick={handleRemoveLogo}
                    className="mt-3 px-3 py-1 rounded-lg text-[11px] font-semibold text-danger hover:bg-danger/10 border border-danger/30 flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" /> Remove Custom Logo
                  </button>
                )}
              </div>

              {/* Upload Dropzone / Action Area (7 cols) */}
              <div className="sm:col-span-7 space-y-3">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                    isUploadingLogo
                      ? 'border-primary/50 bg-primary/5 opacity-80 cursor-wait'
                      : 'border-border hover:border-primary/50 hover:bg-panel-light/60 bg-panel-light/30'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={handleFileSelect}
                    disabled={isUploadingLogo}
                  />
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary mb-2 shadow-sm">
                    {isUploadingLogo ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <UploadCloud className="w-5 h-5" />
                    )}
                  </div>
                  <p className="text-xs font-bold text-white">
                    {isUploadingLogo ? 'Uploading and synchronizing logo...' : 'Click or drop to upload unique store logo'}
                  </p>
                  <p className="text-[11px] text-text-muted mt-1 max-w-xs">
                    Supports high-resolution PNG, JPG, WebP, SVG transparent vector (recommended: 512×512px).
                  </p>
                  <span className="mt-2.5 px-3 py-1 rounded-lg bg-panel border border-border text-[10px] font-mono text-primary font-bold">
                    Browse image files
                  </span>
                </div>

                <div className="p-2.5 bg-panel-light/50 border border-border/70 rounded-xl flex items-center gap-2 text-[11px] text-text-muted">
                  <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>Each store location in your network maintains its own distinct logo branding in PostgreSQL.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Store Configuration Card */}
          <div className="bg-panel border border-border rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">Store configuration</h3>
                <p className="text-[11px] text-text-muted mt-0.5">
                  Identity, operating hours, and checkout defaults for this location.
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-primary/15 text-primary border border-primary/30">
                STORE #104
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">Store name</label>
                <input
                  type="text"
                  value={settings.storeName}
                  onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                  className="w-full bg-panel-light border border-border text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5 flex items-center justify-between">
                  <span>Store ID</span>
                  <span className="text-[10px] text-amber flex items-center gap-1 font-mono font-medium">
                    <Lock className="w-2.5 h-2.5" /> Immutable
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={settings.storeId}
                    disabled
                    readOnly
                    className="w-full bg-panel/70 border border-border/80 text-text-muted text-xs rounded-xl pl-3.5 pr-8 py-2.5 focus:outline-none font-mono cursor-not-allowed select-none"
                    title="Store ID is permanently bound to inventory partition and cannot be changed"
                  />
                  <Lock className="w-3.5 h-3.5 text-text-muted/60 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">Display name</label>
                <input
                  type="text"
                  value={settings.displayName}
                  onChange={(e) => setSettings({ ...settings, displayName: e.target.value })}
                  className="w-full bg-panel-light border border-border text-white text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5 flex items-center justify-between">
                  <span>Time zone</span>
                  <span className="text-[10px] text-primary font-mono">{settings.timeZone ? settings.timeZone.split(' ')[0] : 'UTC'}</span>
                </label>
                <CustomDropdown
                  value={settings.timeZone}
                  onChange={(val) => setSettings({ ...settings, timeZone: val })}
                  options={ALL_TIMEZONES.map((tz) => ({ value: tz.value, label: tz.label }))}
                  searchable={true}
                  searchPlaceholder="Search 30+ timezones (e.g. New York, London, Karachi)..."
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5 flex items-center justify-between">
                  <span>Clock format</span>
                  <span className="text-[10px] text-primary font-mono">{settings.timeFormat || '12h'}</span>
                </label>
                <CustomDropdown
                  value={settings.timeFormat || '12h'}
                  onChange={(val) => setSettings({ ...settings, timeFormat: val as '12h' | '24h' })}
                  options={ALL_TIME_FORMATS.map((f) => ({ value: f.value, label: f.label }))}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5 flex items-center justify-between">
                  <span>Currency</span>
                  <span className="text-[10px] text-primary font-mono">{settings.currency ? settings.currency.split(' ')[0] : 'USD'}</span>
                </label>
                <CustomDropdown
                  value={settings.currency}
                  onChange={(val) => setSettings({ ...settings, currency: val })}
                  options={ALL_CURRENCIES.map((c) => ({ value: c.value, label: c.label }))}
                  searchable={true}
                  searchPlaceholder="Search 30+ currencies (e.g. USD, EUR, PKR, GBP)..."
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">Receipt language</label>
                <CustomDropdown
                  value={settings.receiptLanguage}
                  onChange={(val) => setSettings({ ...settings, receiptLanguage: val })}
                  options={[
                    { value: 'English (United States)', label: 'English (United States)' },
                    { value: 'Spanish (Español)', label: 'Spanish (Español)' },
                    { value: 'French (Français)', label: 'French (Français)' },
                  ]}
                />
              </div>
            </div>

            {/* Live Format Reflection Preview */}
            <div className="mt-4 p-3.5 bg-panel-light/70 border border-primary/20 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Live Format Reflection Preview</div>
                  <div className="text-white font-medium flex flex-wrap items-center gap-2 mt-0.5">
                    <span>Sample Price: <strong className="text-primary font-bold">{formatCurrency(1249.50, settings.currency)}</strong></span>
                    <span className="text-border">|</span>
                    <span>Clock: <strong className="text-text-primary font-mono">{formatLiveDateTimeString(new Date(), settings.timeZone, settings.timeFormat)}</strong></span>
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 bg-primary/10 text-primary border border-primary/30 text-[10px] font-mono rounded self-start sm:self-center font-bold">
                Auto-Applied Globally
              </span>
            </div>
          </div>

          {/* Operating Shift Card */}
          <div className="bg-panel border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-white">Operating shift</h3>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-primary/15 text-primary border border-primary/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Shift A active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">Shift name</label>
                <input
                  type="text"
                  value={settings.shiftName}
                  onChange={(e) => setSettings({ ...settings, shiftName: e.target.value })}
                  className="w-full bg-panel-light border border-border text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">Start time</label>
                <input
                  type="text"
                  value={settings.shiftStart}
                  onChange={(e) => setSettings({ ...settings, shiftStart: e.target.value })}
                  className="w-full bg-panel-light border border-border text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-primary font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">End time</label>
                <input
                  type="text"
                  value={settings.shiftEnd}
                  onChange={(e) => setSettings({ ...settings, shiftEnd: e.target.value })}
                  className="w-full bg-panel-light border border-border text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-primary font-mono"
                />
              </div>
            </div>
          </div>

          {/* Team & Access Card */}
          <div className="bg-panel border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Team & access</h3>
              <p className="text-xs text-text-secondary mt-0.5">
                3 administrators · 12 operators · 4 kiosk service accounts
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/15 text-primary border border-primary/30">
                  Role-based access enabled
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-panel-light text-text-muted border border-border">
                  MFA required for admins
                </span>
              </div>
            </div>
            <button className="text-text-muted hover:text-white font-semibold text-xs inline-flex items-center gap-1 transition-colors">
              Manage access <ArrowRight className="w-3.5 h-3.5 text-primary" />
            </button>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <span className="text-xs text-text-muted">Changes apply to Downtown Supermarket #104 only.</span>
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleDiscard}
                className="px-4 py-2 bg-panel-light border border-border hover:border-border-light text-white rounded-xl text-xs font-medium transition-colors"
              >
                Discard changes
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 bg-primary hover:bg-primary-hover text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-sm"
              >
                Save changes
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: AI Detection & Edge Systems (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Detection & Edge Systems Card */}
          <div className="bg-panel border border-border rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <h3 className="text-sm font-bold text-white">AI detection & edge systems</h3>
              <p className="text-[11px] text-text-muted mt-0.5">
                Detection policies are processed locally on your edge device.
              </p>
            </div>

            {/* Toggle 1 */}
            <div className="flex items-center justify-between pt-2">
              <div>
                <p className="text-xs font-bold text-white">Produce quality detection</p>
                <p className="text-[11px] text-text-muted mt-0.5">Flag visible spoilage, bruising, and surface damage.</p>
              </div>
              <button
                onClick={() =>
                  setSettings({
                    ...settings,
                    produceQualityDetection: !settings.produceQualityDetection,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors relative p-1 shrink-0 ${
                  settings.produceQualityDetection ? 'bg-primary' : 'bg-border'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.produceQualityDetection ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2 */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <div>
                <p className="text-xs font-bold text-white">Unregistered item alerts</p>
                <p className="text-[11px] text-text-muted mt-0.5">Compare recognized items with the active checkout cart.</p>
              </div>
              <button
                onClick={() =>
                  setSettings({
                    ...settings,
                    unregisteredAlerts: !settings.unregisteredAlerts,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors relative p-1 shrink-0 ${
                  settings.unregisteredAlerts ? 'bg-primary' : 'bg-border'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.unregisteredAlerts ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 3 */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <div>
                <p className="text-xs font-bold text-white">Camera detection overlays</p>
                <p className="text-[11px] text-text-muted mt-0.5">Show bounding boxes and confidence in live feeds.</p>
              </div>
              <button
                onClick={() =>
                  setSettings({
                    ...settings,
                    cameraOverlays: !settings.cameraOverlays,
                  })
                }
                className={`w-11 h-6 rounded-full transition-colors relative p-1 shrink-0 ${
                  settings.cameraOverlays ? 'bg-primary' : 'bg-border'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.cameraOverlays ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Slider */}
            <div className="pt-3 border-t border-border/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Minimum detection confidence</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-primary/20 text-primary border border-primary/40">
                  {settings.minConfidence}%
                </span>
              </div>
              <p className="text-[11px] text-text-muted">Lower values flag more items for manual review.</p>
              <input
                type="range"
                min="50"
                max="100"
                value={settings.minConfidence}
                onChange={(e) => setSettings({ ...settings, minConfidence: parseInt(e.target.value, 10) })}
                className="w-full accent-primary cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-text-muted">
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Evidence & Privacy Card */}
          <div className="bg-panel border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-white">Evidence & privacy</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">Camera replay retention</label>
                <CustomDropdown
                  value={settings.replayRetention}
                  onChange={(val) => setSettings({ ...settings, replayRetention: val })}
                  options={[
                    { value: '7 days', label: '7 days' },
                    { value: '14 days', label: '14 days' },
                    { value: '30 days', label: '30 days' },
                  ]}
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-text-muted block mb-1.5">Evidence storage</label>
                <CustomDropdown
                  value={settings.evidenceStorage}
                  onChange={(val) => setSettings({ ...settings, evidenceStorage: val })}
                  options={[
                    { value: 'Local edge only', label: 'Local edge only' },
                    { value: 'Encrypted cloud backup', label: 'Encrypted cloud backup' },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* YOLO11 Core Hardware Card */}
          <div className="bg-panel border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">YOLO11 Core</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-primary/15 text-primary border border-primary/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Active
              </span>
            </div>

            <div className="text-xs font-mono text-text-secondary flex items-center justify-between pt-1">
              <span>RTX 1650</span>
              <span>•</span>
              <span>45 FPS</span>
              <span>•</span>
              <span>4 cameras</span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px]">
              <span className="text-text-muted">Engine v2.8.1 · Last heartbeat just now</span>
              <button className="text-primary hover:underline font-semibold flex items-center gap-0.5">
                Manage device →
              </button>
            </div>
          </div>

          <p className="text-[11px] text-center text-text-muted">
            Policies synced across all 4 kiosks.
          </p>
        </div>
      </div>
    </div>
  );
};
