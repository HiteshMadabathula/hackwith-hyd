import { z } from 'zod';
import { suppliersService } from '../services/suppliers.service.js';
import { hindsightService } from '../services/hindsight.service.js';

export const RecommendSupplierSchema = z.object({
  productQuery: z.string().describe('Product being procured (e.g. "electrical switches")'),
  quantity: z.number().positive().describe('Quantity required'),
  urgency: z.enum(['urgent', 'normal', 'flexible']).describe('Urgency requirement'),
  priorities: z.array(z.string()).optional().describe('Key priorities e.g. ["speed", "reliability", "price", "quality"]'),
});

export type RecommendSupplierInput = z.infer<typeof RecommendSupplierSchema>;

export async function executeRecommendSupplier(input: RecommendSupplierInput) {
  const parsed = RecommendSupplierSchema.parse(input);
  const suppliers = await suppliersService.getAllSuppliers();

  // Gather memories for all suppliers
  const supplierAnalyses = await Promise.all(
    suppliers.map(async supplier => {
      const memories = await hindsightService.recall(parsed.productQuery, supplier.supplierId);
      const product = supplier.products.find(p => p.name.toLowerCase().includes(parsed.productQuery.toLowerCase()) || p.category.toLowerCase().includes(parsed.productQuery.toLowerCase())) || supplier.products[0];
      const totalCost = product ? product.priceUSD * parsed.quantity : 0;

      return {
        supplierId: supplier.supplierId,
        name: supplier.name,
        description: supplier.description,
        priceUSD: product ? product.priceUSD : 0,
        totalCostUSD: totalCost,
        stockAvailable: product ? product.stockAvailable : 0,
        metrics: supplier.metrics,
        memories,
      };
    })
  );

  return {
    procurementRequirement: {
      product: parsed.productQuery,
      quantity: parsed.quantity,
      urgency: parsed.urgency,
      priorities: parsed.priorities || ['reliability', 'price'],
    },
    supplierAnalyses,
    recommendationGuidance: 'Synthesize prices, metrics, and past Hindsight memories to select the best supplier, explicitly justifying trade-offs if the cheapest supplier is not recommended due to reliability or urgency.',
  };
}
