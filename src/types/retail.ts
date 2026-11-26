import { API_BASE_URL } from '../config';

export type LaneStatus = 'scanning' | 'alert' | 'idle' | 'payment';

export interface BoundingBox {
  label: string;
  confidence: number;
  color: 'green' | 'red' | 'amber';
  x: number; // percentage
  y: number;
  width: number;
  height: number;
}

export interface CheckoutLane {
  id: string;
  name: string;
  status: LaneStatus;
  statusLabel: string;
  cameraCode: string;
  fps: number;
  latencyMs: number;
  itemCount: number;
  totalAmount: number;
  subtitle: string;
  activityNote: string;
  boxes: BoundingBox[];
  alertMessage?: string;
  alertType?: 'spoilage' | 'unregistered' | 'quantity';
}

export interface DetectionLog {
  id: string;
  timestamp: string;
  lane: string;
  itemsDetected: string;
  confidenceScore: number;
  qualityStatus: 'All Fresh' | 'Spoiled Flagged' | 'Review Required';
  totalBill: number;
}

export interface ExceptionItem {
  id: string;
  lane: string;
  title: string;
  description: string;
  confidence: number;
  time: string;
  priority: 'high' | 'medium' | 'low';
  resolved?: boolean;
}

export interface InventoryItem {
  id: string;
  storeId?: number;
  sku: string;
  name: string;
  classLabel?: string;
  category: string;
  onHand: number;
  minStock: number;
  freshness: number;
  price?: number;
  shelfLocation?: string;
  status: 'In stock' | 'Low stock' | 'Spoiled / Flagged';
}

export interface QualityEvent {
  id: string;
  time: string;
  lane: string;
  detectedItem: string;
  qualityIssue: string;
  confidence: number;
  priority: 'High' | 'Medium' | 'Low';
  resolution: string;
}

export interface SecurityEvent {
  id: string;
  time: string;
  lane: string;
  eventType: string;
  confidence: number;
  severity: 'High' | 'Medium' | 'Low';
  status: string;
  scannedQty?: number;
  visibleQty?: number;
  itemPlacedTime?: string;
  mismatchTime?: string;
  reviewTime?: string;
}

export interface StoreSettings {
  storeName: string;
  storeId: string;
  displayName: string;
  logoUrl?: string | null;
  timeZone: string;
  timeFormat?: '12h' | '24h';
  currency: string;
  receiptLanguage: string;
  shiftName: string;
  shiftStart: string;
  shiftEnd: string;
  produceQualityDetection: boolean;
  unregisteredAlerts: boolean;
  cameraOverlays: boolean;
  minConfidence: number;
  replayRetention: string;
  evidenceStorage: string;
}

export type UserRole = 'SUPER_ADMIN' | 'STORE_ADMIN' | 'STAFF';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  storeId?: number | null;
  storeName?: string | null;
  storeCode?: string | null;
}

export interface StoreLocation {
  id: number | string;
  name: string;
  code: string;
  address: string;
  city: string;
  type: 'Supermarket' | 'Express Mart' | 'Produce Center' | 'Cold Storage Hub';
  status: 'Online / Active' | 'Restocking' | 'Under Maintenance';
  cameraNodes: number;
  aisles: number;
  manager: string;
  contactPhone?: string;
  logoUrl?: string | null;
  freshnessScore?: number;
  onHandUnits?: number;
  inventoryValuation?: number;
  isPrimary?: boolean;
  adminUserId?: number;
  adminEmail?: string;
  adminName?: string;
}

export const mapDbStoreToStoreLocation = (item: any): StoreLocation => ({
  id: item.id,
  code: String(item.code || '').startsWith('#') ? item.code : `#${item.code}`,
  name: item.name,
  address: item.address,
  city: item.city,
  type: (item.store_type || item.type || 'Supermarket') as any,
  status: (item.status || 'Online / Active') as any,
  cameraNodes: Number(item.camera_nodes ?? item.cameraNodes ?? 4),
  aisles: Number(item.aisles ?? 10),
  manager: item.manager || 'Store Manager',
  contactPhone: item.contact_phone ?? item.contactPhone ?? '',
  logoUrl: item.logo_url
    ? (item.logo_url.startsWith('http') ? item.logo_url : `${API_BASE_URL}${item.logo_url}`)
    : (item.logoUrl || null),
  isPrimary: Boolean(item.is_primary ?? item.isPrimary),
  onHandUnits: Number(item.on_hand_units ?? item.onHandUnits ?? 0),
  inventoryValuation: Number(item.inventory_valuation ?? item.inventoryValuation ?? 0),
  freshnessScore: Number(item.freshness_score ?? item.freshnessScore ?? 98.0),
  adminUserId: item.admin_user_id,
  adminEmail: item.admin_email,
  adminName: item.admin_name,
});
