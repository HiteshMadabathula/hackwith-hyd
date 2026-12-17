import { z } from 'zod';
import { hindsightService } from '../services/hindsight.service.js';

export const RetrieveSupplierMemoriesSchema = z.object({
  query: z.string().describe('Search query for past experiences or issues (e.g. "delivery delays", "defective switches", "reliable")'),
  supplierId: z.string().optional().describe('Optional supplier ID filter (e.g. "SUP-A", "SUP-B", "SUP-C")'),
});

export type RetrieveSupplierMemoriesInput = z.infer<typeof RetrieveSupplierMemoriesSchema>;

export async function executeRetrieveSupplierMemories(input: RetrieveSupplierMemoriesInput) {
  const parsed = RetrieveSupplierMemoriesSchema.parse(input);
  const memories = await hindsightService.recall(parsed.query, parsed.supplierId);

  return {
    query: parsed.query,
    supplierFilter: parsed.supplierId || 'all',
    memoriesFound: memories.length,
    memories: memories.map(m => ({
      id: m.id,
      content: m.content,
      category: m.category,
      metadata: m.metadata,
      createdAt: m.createdAt,
    })),
  };
}
