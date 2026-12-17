import { z } from 'zod';
import { suppliersService } from '../services/suppliers.service.js';

export const CompareSuppliersSchema = z.object({
  supplierIds: z.array(z.string()).describe('List of supplier IDs to compare (e.g. ["SUP-A", "SUP-B", "SUP-C"])'),
  productName: z.string().optional().describe('Specific product name being procured to compare exact pricing'),
});

export type CompareSuppliersInput = z.infer<typeof CompareSuppliersSchema>;

export async function executeCompareSuppliers(input: CompareSuppliersInput) {
  const parsed = CompareSuppliersSchema.parse(input);
  const allSuppliers = await suppliersService.getAllSuppliers();

  const compared = parsed.supplierIds.map(id => {
    const s = allSuppliers.find(sup => sup.supplierId === id || sup.name.toLowerCase().includes(id.toLowerCase()));
    if (!s) {
      return { supplierId: id, found: false, error: 'Supplier not found' };
    }
    const product = parsed.productName
      ? s.products.find(p => p.name.toLowerCase().includes(parsed.productName!.toLowerCase()) || p.category.toLowerCase().includes(parsed.productName!.toLowerCase()))
      : s.products[0];

    return {
      supplierId: s.supplierId,
      name: s.name,
      found: true,
      priceUSD: product ? product.priceUSD : 'N/A',
      productName: product ? product.name : 'N/A',
      stockAvailable: product ? product.stockAvailable : 0,
      qualityRating: s.metrics.qualityRating,
      deliveryReliabilityPercent: s.metrics.deliveryReliabilityPercent,
      deliverySpeedDays: s.metrics.deliverySpeedDays,
      priceScore: s.metrics.priceScore,
    };
  });

  return {
    comparedAt: new Date().toISOString(),
    productFilter: parsed.productName || 'General',
    comparisons: compared,
  };
}
