import { z } from 'zod';
import { suppliersService } from '../services/suppliers.service.js';
import { hindsightService } from '../services/hindsight.service.js';

export const RecordSupplierExperienceSchema = z.object({
  supplierId: z.string().describe('Supplier ID (e.g. "SUP-A", "SUP-B", "SUP-C")'),
  productName: z.string().describe('Product name purchased'),
  quantity: z.number().positive().describe('Quantity purchased'),
  totalCostUSD: z.number().positive().describe('Total cost in USD'),
  status: z.enum(['completed', 'delayed', 'defective', 'pending']).describe('Experience status outcome'),
  notes: z.string().describe('Detailed observation about the experience, delivery timeliness, quality, or communication'),
});

export type RecordSupplierExperienceInput = z.infer<typeof RecordSupplierExperienceSchema>;

export async function executeRecordSupplierExperience(input: RecordSupplierExperienceInput) {
  const parsed = RecordSupplierExperienceSchema.parse(input);
  const supplier = await suppliersService.getSupplierById(parsed.supplierId);
  const supplierName = supplier ? supplier.name : parsed.supplierId;

  const orderId = `ORD-${Math.floor(100 + Math.random() * 900)}`;
  const orderRecord = {
    orderId,
    supplierId: parsed.supplierId,
    supplierName,
    productName: parsed.productName,
    quantity: parsed.quantity,
    totalCostUSD: parsed.totalCostUSD,
    orderedAt: new Date().toISOString().split('T')[0],
    status: parsed.status,
    notes: parsed.notes,
  };

  await suppliersService.addOrder(orderRecord);

  // If status is delayed or defective, update metrics
  if (parsed.status === 'delayed') {
    const currentRel = supplier ? supplier.metrics.deliveryReliabilityPercent : 80;
    await suppliersService.updateSupplierMetrics(parsed.supplierId, {
      deliveryReliabilityPercent: Math.max(10, currentRel - 15),
    });
  } else if (parsed.status === 'defective') {
    const currentQual = supplier ? supplier.metrics.qualityRating : 4.0;
    await suppliersService.updateSupplierMetrics(parsed.supplierId, {
      qualityRating: Math.max(1.0, currentQual - 0.8),
    });
  } else if (parsed.status === 'completed') {
    const currentRel = supplier ? supplier.metrics.deliveryReliabilityPercent : 90;
    await suppliersService.updateSupplierMetrics(parsed.supplierId, {
      deliveryReliabilityPercent: Math.min(100, currentRel + 2),
    });
  }

  // Retain memory in Hindsight
  const memoryContent = `${supplierName} (${parsed.supplierId}) fulfilled order ${orderId} for ${parsed.quantity} units of ${parsed.productName} with status "${parsed.status}". Notes: ${parsed.notes}`;
  const hindsightResult = await hindsightService.retain(
    memoryContent,
    { supplierId: parsed.supplierId, supplierName, orderId, status: parsed.status },
    'procurement_experience'
  );

  return {
    success: true,
    orderRecorded: orderRecord,
    hindsightMemoryResult: hindsightResult,
    message: `Successfully recorded experience for ${supplierName} and retained memory in Hindsight.`,
  };
}
