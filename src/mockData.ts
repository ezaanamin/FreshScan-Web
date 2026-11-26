import {
  CheckoutLane,
  DetectionLog,
  ExceptionItem,
  InventoryItem,
  QualityEvent,
  StoreSettings,
} from './types/retail';

export const INITIAL_LANES: CheckoutLane[] = [
  {
    id: 'lane-01',
    name: 'LANE 01',
    status: 'scanning',
    statusLabel: 'SCANNING',
    cameraCode: 'CAM-104-01',
    fps: 45,
    latencyMs: 18,
    itemCount: 6,
    totalAmount: 18.40,
    subtitle: 'Customer Scanning',
    activityNote: '6 items in cart · Total $18.40',
    boxes: [
      { label: 'Fresh Apple 0.96', confidence: 0.96, color: 'green', x: 22, y: 35, width: 24, height: 38 },
      { label: 'Eggs 0.94', confidence: 0.94, color: 'green', x: 52, y: 32, width: 26, height: 42 },
    ],
  },
  {
    id: 'lane-02',
    name: 'LANE 02',
    status: 'alert',
    statusLabel: 'QUALITY ALERT',
    cameraCode: 'CAM-104-02',
    fps: 45,
    latencyMs: 22,
    itemCount: 4,
    totalAmount: 24.80,
    subtitle: 'Replacement suggested',
    activityNote: 'Rotten strawberry detected',
    alertMessage: 'Rotten Strawberry Detected in Lane 2',
    alertType: 'spoilage',
    boxes: [
      { label: 'Rotten Strawberry 0.98', confidence: 0.98, color: 'red', x: 38, y: 26, width: 34, height: 48 },
    ],
  },
  {
    id: 'lane-03',
    name: 'LANE 03',
    status: 'idle',
    statusLabel: 'IDLE',
    cameraCode: 'CAM-104-03',
    fps: 45,
    latencyMs: 15,
    itemCount: 0,
    totalAmount: 0.00,
    subtitle: 'Ready for next checkout',
    activityNote: 'Camera online · No activity',
    boxes: [],
  },
  {
    id: 'lane-04',
    name: 'LANE 04',
    status: 'payment',
    statusLabel: 'PAYMENT',
    cameraCode: 'CAM-104-04',
    fps: 45,
    latencyMs: 20,
    itemCount: 9,
    totalAmount: 42.65,
    subtitle: 'Processing Payment',
    activityNote: 'Apple Pay contactless approved',
    boxes: [
      { label: 'Contactless detected', confidence: 0.99, color: 'green', x: 42, y: 50, width: 32, height: 26 },
    ],
  },
];

export const INITIAL_DETECTION_LOGS: DetectionLog[] = [
  {
    id: 'log-1',
    timestamp: '14:22:36',
    lane: 'Lane 02',
    itemsDetected: 'Strawberries, Whole milk + 3 items',
    confidenceScore: 98.6,
    qualityStatus: 'Spoiled Flagged',
    totalBill: 24.80,
  },
  {
    id: 'log-2',
    timestamp: '14:21:58',
    lane: 'Lane 01',
    itemsDetected: 'Fresh apples, Eggs + 4 items',
    confidenceScore: 96.4,
    qualityStatus: 'All Fresh',
    totalBill: 18.40,
  },
  {
    id: 'log-3',
    timestamp: '14:20:42',
    lane: 'Lane 04',
    itemsDetected: 'Bananas, Avocado + 7 items',
    confidenceScore: 99.1,
    qualityStatus: 'All Fresh',
    totalBill: 42.65,
  },
  {
    id: 'log-4',
    timestamp: '14:19:15',
    lane: 'Lane 01',
    itemsDetected: 'Tomatoes, Butter + 2 items',
    confidenceScore: 97.8,
    qualityStatus: 'All Fresh',
    totalBill: 16.20,
  },
];

export const INITIAL_EXCEPTIONS: ExceptionItem[] = [
  {
    id: 'exc-1',
    lane: 'Lane 02 · Quality rejection',
    title: 'Rotten strawberry detected',
    description: '98.0% confidence · Flagged at 14:22',
    confidence: 98.0,
    time: '14:22',
    priority: 'high',
  },
  {
    id: 'exc-2',
    lane: 'Lane 01 · Unregistered item',
    title: 'Unregistered item detected (Butter)',
    description: 'Butter · Item not in current cart',
    confidence: 96.2,
    time: '14:18',
    priority: 'medium',
  },
  {
    id: 'exc-3',
    lane: 'Lane 04 · Quantity check',
    title: 'Quantity check · Eggs 12x',
    description: '12x Eggs · Verify carton count',
    confidence: 97.1,
    time: '14:12',
    priority: 'low',
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [];

export const INITIAL_QUALITY_EVENTS: QualityEvent[] = [];


export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'Downtown Supermarket #104',
  storeId: '104',
  displayName: 'Downtown Supermarket',
  timeZone: 'UTC (UTC+00:00)',
  timeFormat: '12h',
  currency: 'USD — US Dollar ($)',
  receiptLanguage: 'English (United States)',
  shiftName: 'Shift A',
  shiftStart: '06:00',
  shiftEnd: '14:30',
  produceQualityDetection: true,
  unregisteredAlerts: true,
  cameraOverlays: true,
  minConfidence: 90,
  replayRetention: '7 days',
  evidenceStorage: 'Local edge only',
};
