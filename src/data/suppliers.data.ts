export interface Product {
  productId: string;
  name: string;
  category: string;
  priceUSD: number;
  unit: string;
  stockAvailable: number;
}

export interface SupplierMetric {
  qualityRating: number; // out of 5.0
  deliveryReliabilityPercent: number; // e.g. 95%
  deliverySpeedDays: number; // average days
  priceScore: number; // e.g. out of 5
}

export interface Supplier {
  supplierId: string;
  name: string;
  description: string;
  contactEmail: string;
  metrics: SupplierMetric;
  products: Product[];
}

export interface OrderRecord {
  orderId: string;
  supplierId: string;
  supplierName: string;
  productName: string;
  quantity: number;
  totalCostUSD: number;
  orderedAt: string;
  status: 'completed' | 'delayed' | 'defective' | 'pending';
  notes: string;
}

export const initialSuppliers: Supplier[] = [
  {
    supplierId: 'SUP-A',
    name: 'VoltCraft Electricals',
    description: 'Budget-friendly electrical supplier offering lowest market prices.',
    contactEmail: 'sales@voltcraftelectricals.com',
    metrics: {
      qualityRating: 4.0,
      deliveryReliabilityPercent: 75.0, // History of delayed deliveries
      deliverySpeedDays: 6,
      priceScore: 4.9,
    },
    products: [
      {
        productId: 'PROD-SW-01',
        name: 'Electrical Switch 10A',
        category: 'Electrical Switches',
        priceUSD: 1.20,
        unit: 'piece',
        stockAvailable: 5000,
      },
      {
        productId: 'PROD-CB-01',
        name: 'Circuit Breaker 20A',
        category: 'Circuit Breakers',
        priceUSD: 4.50,
        unit: 'piece',
        stockAvailable: 1200,
      }
    ],
  },
  {
    supplierId: 'SUP-B',
    name: 'PowerLine Solutions',
    description: 'Premium reliability electrical supplier with rapid fulfillment.',
    contactEmail: 'orders@powerlinesolutions.com',
    metrics: {
      qualityRating: 4.8,
      deliveryReliabilityPercent: 98.0, // Consistently reliable
      deliverySpeedDays: 2,
      priceScore: 3.8,
    },
    products: [
      {
        productId: 'PROD-SW-01',
        name: 'Electrical Switch 10A',
        category: 'Electrical Switches',
        priceUSD: 1.50,
        unit: 'piece',
        stockAvailable: 3500,
      },
      {
        productId: 'PROD-CB-01',
        name: 'Circuit Breaker 20A',
        category: 'Circuit Breakers',
        priceUSD: 5.20,
        unit: 'piece',
        stockAvailable: 800,
      }
    ],
  },
  {
    supplierId: 'SUP-C',
    name: 'ElectroMax Trading',
    description: 'Mid-market electrical supplier with competitive wholesale pricing.',
    contactEmail: 'contact@electromaxtrading.com',
    metrics: {
      qualityRating: 3.2,
      deliveryReliabilityPercent: 90.0,
      deliverySpeedDays: 3,
      priceScore: 4.4,
    },
    products: [
      {
        productId: 'PROD-SW-01',
        name: 'Electrical Switch 10A',
        category: 'Electrical Switches',
        priceUSD: 1.30,
        unit: 'piece',
        stockAvailable: 10000,
      },
      {
        productId: 'PROD-CB-01',
        name: 'Circuit Breaker 20A',
        category: 'Circuit Breakers',
        priceUSD: 4.80,
        unit: 'piece',
        stockAvailable: 2000,
      }
    ],
  },
];

export const initialOrders: OrderRecord[] = [
  {
    orderId: 'ORD-101',
    supplierId: 'SUP-A',
    supplierName: 'VoltCraft Electricals',
    productName: 'Electrical Switch 10A',
    quantity: 250,
    totalCostUSD: 300.00,
    orderedAt: '2026-10-15',
    status: 'delayed',
    notes: 'Shipped 4 days late, causing project timeline slippage.',
  },
  {
    orderId: 'ORD-102',
    supplierId: 'SUP-B',
    supplierName: 'PowerLine Solutions',
    productName: 'Electrical Switch 10A',
    quantity: 500,
    totalCostUSD: 750.00,
    orderedAt: '2026-11-01',
    status: 'completed',
    notes: 'Arrived 1 day early in pristine condition. Excellent communication.',
  },
  {
    orderId: 'ORD-103',
    supplierId: 'SUP-C',
    supplierName: 'ElectroMax Trading',
    productName: 'Electrical Switch 10A',
    quantity: 300,
    totalCostUSD: 390.00,
    orderedAt: '2026-11-10',
    status: 'defective',
    notes: '15% of switches had faulty spring mechanisms and failed continuity tests.',
  },
];
