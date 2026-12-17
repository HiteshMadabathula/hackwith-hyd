import { executeSearchSuppliers } from '../tools/searchSuppliers';
import { executeCompareSuppliers } from '../tools/compareSuppliers';
import { executeRetrieveSupplierMemories } from '../tools/retrieveSupplierMemories';
import { executeRecordSupplierExperience } from '../tools/recordSupplierExperience';
import { executeRecommendSupplier } from '../tools/recommendSupplier';
import { suppliersService } from '../services/suppliers.service';
import { hindsightService } from '../services/hindsight.service';

describe('VendorLens Agent Tools', () => {
  beforeEach(() => {
    suppliersService.resetData();
    hindsightService.resetMemories();
  });

  test('Tool 1: Search Suppliers', async () => {
    const result = await executeSearchSuppliers({ productQuery: 'switch' });
    expect(result.suppliers.length).toBeGreaterThan(0);
    expect(result.suppliers[0].product.name).toContain('Switch');
  });

  test('Tool 2: Compare Suppliers', async () => {
    const result = await executeCompareSuppliers({ supplierIds: ['SUP-A', 'SUP-B'], productName: 'Electrical Switch' });
    expect(result.comparisons.length).toBe(2);
    expect(result.comparisons[0].priceUSD).toBeDefined();
    expect(result.comparisons[1].qualityRating).toBeDefined();
  });

  test('Tool 3: Retrieve Supplier Memories', async () => {
    const result = await executeRetrieveSupplierMemories({ query: 'late delivery', supplierId: 'SUP-A' });
    expect(result.memories.length).toBeGreaterThan(0);
    expect(result.memories[0].content).toContain('VoltCraft');
  });

  test('Tool 4: Record Supplier Experience', async () => {
    const result = await executeRecordSupplierExperience({
      supplierId: 'SUP-B',
      productName: 'Electrical Switch 10A',
      quantity: 100,
      totalCostUSD: 150,
      status: 'delayed',
      notes: 'Delivered late during test run.',
    });
    expect(result.success).toBe(true);
    expect(result.orderRecorded.status).toBe('delayed');
    expect(result.hindsightMemoryResult.success).toBe(true);
  });

  test('Tool 5: Recommend Supplier', async () => {
    const result = await executeRecommendSupplier({
      productQuery: 'Electrical Switch 10A',
      quantity: 100,
      urgency: 'urgent',
    });
    expect(result.supplierAnalyses.length).toBe(3);
    expect(result.procurementRequirement.urgency).toBe('urgent');
  });
});
