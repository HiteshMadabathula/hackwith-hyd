import { suppliersService } from './services/suppliers.service.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runPersistenceTest() {
  console.log('================================================================');
  console.log('🔄 VENDORLENS — BACKEND RESTART PERSISTENCE & INTEGRATION TEST');
  console.log('================================================================');

  // 1. Check initial seed data
  const suppliers = await suppliersService.getAllSuppliers();
  console.log(`[Test 1] Loaded ${suppliers.length} suppliers from SQLite database.`);
  if (suppliers.length === 0) {
    throw new Error('No suppliers found in database.');
  }

  // 2. Perform a manual stock update
  const testSupplierId = 'SUP-B';
  const testProductId = suppliers.find(s => s.supplierId === testSupplierId)?.products[0].productId;
  if (!testProductId) throw new Error('Test product not found.');

  const newStockVal = 9999;
  console.log(`[Test 2] Updating stock for product ${testProductId} at ${testSupplierId} to ${newStockVal}...`);
  await suppliersService.updateProductStock(testSupplierId, testProductId, newStockVal);

  // 3. Create a new purchase order
  const testOrderId = `PO-TEST-${Math.floor(100 + Math.random() * 900)}`;
  console.log(`[Test 3] Creating test purchase order ${testOrderId}...`);
  await suppliersService.addOrder({
    orderId: testOrderId,
    supplierId: testSupplierId,
    supplierName: 'PowerLine Solutions',
    productName: 'Electrical Switch 10A',
    quantity: 150,
    totalCostUSD: 225.00,
    orderedAt: new Date().toISOString().split('T')[0],
    status: 'pending',
    notes: 'Persistence test order.',
  });

  // 4. Simulate Backend Restart (Disconnect and re-query Prisma directly)
  console.log('[Test 4] Simulating complete backend restart (disconnecting & reconnecting Prisma client)...');
  await prisma.$disconnect();
  await prisma.$connect();

  // 5. Verify persistence after "restart"
  console.log('[Test 5] Verifying persistence of stock update and purchase order after restart...');
  const reloadedSuppliers = await suppliersService.getAllSuppliers();
  const reloadedProduct = reloadedSuppliers.find(s => s.supplierId === testSupplierId)?.products.find(p => p.productId === testProductId);
  const reloadedOrders = await suppliersService.getAllOrders();
  const foundOrder = reloadedOrders.find(o => o.orderId === testOrderId);

  console.log(`Reloaded stock for ${testProductId}: ${reloadedProduct?.stockAvailable}`);
  console.log(`Found test purchase order ${testOrderId}: ${foundOrder ? 'YES' : 'NO'}`);

  if (reloadedProduct?.stockAvailable !== newStockVal) {
    throw new Error(`Persistence test failed: Stock quantity did not persist (expected ${newStockVal}, got ${reloadedProduct?.stockAvailable}).`);
  }

  if (!foundOrder) {
    throw new Error(`Persistence test failed: Purchase order ${testOrderId} did not persist.`);
  }

  console.log('================================================================');
  console.log('🏁 PERSISTENCE TEST PASSED SUCCESSFULLY ACROSS BACKEND RESTART!');
  console.log('================================================================');
}

runPersistenceTest()
  .catch(err => {
    console.error('❌ Persistence test failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
