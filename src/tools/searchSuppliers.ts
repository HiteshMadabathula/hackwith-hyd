import { z } from 'zod';
import { suppliersService } from '../services/suppliers.service.js';

export const SearchSuppliersSchema = z.object({
  productQuery: z.string().describe('Product name or category to search for (e.g. "electrical switch", "circuit breaker")'),
  minStock: z.number().optional().describe('Minimum required stock quantity'),
});

export type SearchSuppliersInput = z.infer<typeof SearchSuppliersSchema>;

export async function executeSearchSuppliers(input: SearchSuppliersInput) {
  const parsed = SearchSuppliersSchema.parse(input);
  const results = await suppliersService.searchSuppliers(parsed.productQuery, parsed.minStock);

  return {
    query: parsed.productQuery,
    matchCount: results.length,
    suppliers: results.map(r => ({
      supplierId: r.supplier.supplierId,
      name: r.supplier.name,
      description: r.supplier.description,
      contactEmail: r.supplier.contactEmail,
      product: r.product,
      metrics: r.supplier.metrics,
    })),
  };
}
