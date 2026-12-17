import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface SupplierMetric {
  qualityRating: number;
  deliveryReliabilityPercent: number;
  deliverySpeedDays: number;
  priceScore: number;
}

export interface Product {
  productId: string;
  name: string;
  category: string;
  priceUSD: number;
  unit: string;
  stockAvailable: number;
}

export interface Supplier {
  supplierId: string;
  name: string;
  description: string;
  contactEmail: string;
  address?: string;
  imageUrl?: string;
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

export interface StockAlert {
  alertId: string;
  productId: string;
  productName: string;
  supplierId: string;
  supplierName: string;
  currentStock: number;
  minThreshold: number;
  status: 'low_stock' | 'out_of_stock';
  resolved: boolean;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
  settings: {
    autoRestockAlerts: boolean;
    emailNotifications: boolean;
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const apiClient = {
  async checkHealth() {
    const res = await api.get('/health');
    return res.data;
  },

  async getSuppliers(): Promise<{ suppliers: Supplier[] }> {
    const res = await api.get('/suppliers');
    return res.data;
  },

  async getOrders(): Promise<{ orders: OrderRecord[] }> {
    const res = await api.get('/orders');
    return res.data;
  },

  async getAlerts(): Promise<{ alerts: StockAlert[] }> {
    const res = await api.get('/alerts');
    return res.data;
  },

  async resolveAlert(alertId: string) {
    const res = await api.post(`/alerts/${alertId}/resolve`);
    return res.data;
  },

  async approveRestock(data: { productId: string; productName: string; supplierId: string; quantity: number }) {
    const res = await api.post('/restock/approve', data);
    return res.data;
  },

  async updateStock(supplierId: string, productId: string, stockAvailable: number) {
    const res = await api.put(`/suppliers/${supplierId}/products/${productId}/stock`, { stockAvailable });
    return res.data;
  },

  async getProfile(): Promise<{ profile: UserProfile }> {
    const res = await api.get('/profile');
    return res.data;
  },

  async updateProfile(profile: Partial<UserProfile>) {
    const res = await api.put('/profile', profile);
    return res.data;
  },

  async sendChatMessage(message: string, history: ChatMessage[] = []): Promise<{ response: string; toolCallsTrace: any[] }> {
    const res = await api.post('/chat', { message, history });
    return res.data;
  },

  async recordExperience(data: {
    supplierId: string;
    productName: string;
    quantity: number;
    totalCostUSD: number;
    status: 'completed' | 'delayed' | 'defective' | 'pending';
    notes: string;
  }) {
    const res = await api.post('/experiences', data);
    return res.data;
  },

  async resetState() {
    const res = await api.post('/reset');
    return res.data;
  },
};
