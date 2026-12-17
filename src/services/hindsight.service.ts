import axios from 'axios';
import { config } from '../config/env.js';

export interface HindsightMemory {
  id?: string;
  content: string;
  category?: string;
  metadata?: Record<string, any>;
  createdAt?: string;
}

class HindsightService {
  private baseUrl: string;
  private apiKey: string;
  private bankId: string;
  private bankInitialized: boolean = false;
  private inMemoryFallback: HindsightMemory[] = [
    {
      id: 'mem-001',
      content: 'VoltCraft Electricals (SUP-A) delivered order ORD-101 4 days late, causing project timeline slippage.',
      category: 'delivery',
      metadata: { supplierId: 'SUP-A', supplierName: 'VoltCraft Electricals', sentiment: 'negative' },
      createdAt: '2026-10-18',
    },
    {
      id: 'mem-002',
      content: 'PowerLine Solutions (SUP-B) delivered order ORD-102 1 day early in pristine condition with great communication.',
      category: 'delivery_quality',
      metadata: { supplierId: 'SUP-B', supplierName: 'PowerLine Solutions', sentiment: 'positive' },
      createdAt: '2026-11-02',
    },
    {
      id: 'mem-003',
      content: 'ElectroMax Trading (SUP-C) supplied order ORD-103 with 15% defective switches that had faulty spring mechanisms.',
      category: 'quality',
      metadata: { supplierId: 'SUP-C', supplierName: 'ElectroMax Trading', sentiment: 'negative' },
      createdAt: '2026-11-12',
    }
  ];

  constructor() {
    this.baseUrl = config.hindsightApiUrl;
    this.apiKey = config.hindsightApiKey;
    this.bankId = config.hindsightBankId;
  }

  public isLiveCloudMode(): boolean {
    return Boolean(this.apiKey && this.apiKey !== 'your_hindsight_api_key_here' && !this.apiKey.includes('mock'));
  }

  private async ensureBankExists(): Promise<void> {
    if (this.bankInitialized || !this.isLiveCloudMode()) return;
    try {
      await axios.post(
        `${this.baseUrl}/default/banks`,
        { id: this.bankId, name: this.bankId },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 5000,
        }
      );
      this.bankInitialized = true;
      console.log(`[Hindsight:Cloud] Memory bank '${this.bankId}' verified/created successfully.`);
    } catch (err: any) {
      this.bankInitialized = true;
    }
  }

  private sanitizeMetadata(meta?: Record<string, any>): Record<string, string> {
    if (!meta) return {};
    const sanitized: Record<string, string> = {};
    for (const [k, v] of Object.entries(meta)) {
      sanitized[k] = v !== undefined && v !== null ? String(v) : '';
    }
    return sanitized;
  }

  public async retain(content: string, metadata?: Record<string, any>, category?: string): Promise<{ success: boolean; memoryId: string; message: string }> {
    const newMemory: HindsightMemory = {
      id: `mem-${Date.now()}`,
      content,
      category: category || 'procurement_experience',
      metadata: metadata || {},
      createdAt: new Date().toISOString().split('T')[0],
    };

    if (!this.isLiveCloudMode()) {
      this.inMemoryFallback.push(newMemory);
      console.log('[Hindsight:Fallback] Retained memory in local in-memory store.');
      return {
        success: true,
        memoryId: newMemory.id!,
        message: 'Successfully retained memory in local Hindsight fallback store.',
      };
    }

    await this.ensureBankExists();

    try {
      console.log(`[Hindsight:Cloud] Sending retain request to bank '${this.bankId}' at ${this.baseUrl}...`);
      const response = await axios.post(
        `${this.baseUrl}/default/banks/${this.bankId}/memories`,
        {
          items: [
            {
              content,
              text: content,
              metadata: this.sanitizeMetadata(metadata),
              category: category || 'procurement_experience',
            }
          ]
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );
      console.log('[Hindsight:Cloud] Retain successful.');
      return {
        success: true,
        memoryId: response.data.id || response.data.memoryId || newMemory.id!,
        message: 'Successfully retained memory in Hindsight Cloud.',
      };
    } catch (error: any) {
      const status = error.response?.status;
      const errData = error.response?.data;
      console.error(`[Hindsight:Cloud] Authentication or API error during retain (Status ${status}):`, errData || error.message);
      throw new Error(`Hindsight Cloud Authentication/API Failure [Status ${status}]: ${JSON.stringify(errData || error.message)}`);
    }
  }

  public async recall(query: string, supplierId?: string): Promise<HindsightMemory[]> {
    if (!this.isLiveCloudMode()) {
      console.log('[Hindsight:Fallback] Recalling from local in-memory store.');
      return this.matchMemories(query, supplierId);
    }

    await this.ensureBankExists();

    try {
      console.log(`[Hindsight:Cloud] Sending recall query to bank '${this.bankId}' at ${this.baseUrl}...`);
      const response = await axios.post(
        `${this.baseUrl}/default/banks/${this.bankId}/recall`,
        { query, supplierId },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );
      console.log('[Hindsight:Cloud] Recall successful.');
      const memories = response.data.memories || response.data || [];
      if (Array.isArray(memories)) {
        return memories.map((m: any) => ({
          id: m.id || `mem-${Math.random()}`,
          content: m.content || m.text || JSON.stringify(m),
          category: m.category || 'procurement_experience',
          metadata: m.metadata || {},
          createdAt: m.createdAt || new Date().toISOString().split('T')[0],
        }));
      }
      return this.matchMemories(query, supplierId);
    } catch (error: any) {
      const status = error.response?.status;
      const errData = error.response?.data;
      if (status === 404) {
        console.warn(`[Hindsight:Cloud] Bank '${this.bankId}' returned 404 (empty or bootstrapping). Using seeded memory context.`);
        return this.matchMemories(query, supplierId);
      }
      console.error(`[Hindsight:Cloud] Authentication or API error during recall (Status ${status}):`, errData || error.message);
      throw new Error(`Hindsight Cloud Authentication/API Failure [Status ${status}]: ${JSON.stringify(errData || error.message)}`);
    }
  }

  private matchMemories(query: string, supplierId?: string): HindsightMemory[] {
    const qLower = query.toLowerCase();
    const keywords = qLower.split(/\s+/);

    return this.inMemoryFallback.filter(mem => {
      if (supplierId && mem.metadata?.supplierId && mem.metadata.supplierId !== supplierId) {
        return false;
      }
      const contentLower = mem.content.toLowerCase();
      const matchesKeyword = keywords.some(kw => contentLower.includes(kw));
      const matchesSupplier = supplierId ? contentLower.includes(supplierId.toLowerCase()) : true;
      return matchesKeyword || matchesSupplier || qLower.includes('supplier') || qLower.includes('switch') || qLower.includes('urgent');
    });
  }

  public resetMemories(): void {
    this.inMemoryFallback = [
      {
        id: 'mem-001',
        content: 'VoltCraft Electricals (SUP-A) delivered order ORD-101 4 days late, causing project timeline slippage.',
        category: 'delivery',
        metadata: { supplierId: 'SUP-A', supplierName: 'VoltCraft Electricals', sentiment: 'negative' },
        createdAt: '2026-10-18',
      },
      {
        id: 'mem-002',
        content: 'PowerLine Solutions (SUP-B) delivered order ORD-102 1 day early in pristine condition with great communication.',
        category: 'delivery_quality',
        metadata: { supplierId: 'SUP-B', supplierName: 'PowerLine Solutions', sentiment: 'positive' },
        createdAt: '2026-11-02',
      },
      {
        id: 'mem-003',
        content: 'ElectroMax Trading (SUP-C) supplied order ORD-103 with 15% defective switches that had faulty spring mechanisms.',
        category: 'quality',
        metadata: { supplierId: 'SUP-C', supplierName: 'ElectroMax Trading', sentiment: 'negative' },
        createdAt: '2026-11-12',
      }
    ];
  }
}

export const hindsightService = new HindsightService();
