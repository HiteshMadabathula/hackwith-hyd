import { spawn, ChildProcess } from 'child_process';
import axios from 'axios';

const PORT = 3002;
const BASE_URL = `http://localhost:${PORT}/api`;

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForServer(url: string, timeoutMs = 10000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await axios.get(url, { timeout: 1000 });
      if (res.status === 200) return true;
    } catch (e) {
      // Not ready yet
    }
    await sleep(300);
  }
  return false;
}

async function runMultiProcessTest() {
  console.log('================================================================');
  console.log('🚀 VENDORLENS — TRUE MULTI-PROCESS PERSISTENCE TEST');
  console.log('================================================================');

  // 1. Start Process 1
  console.log('[Step 1] Starting Backend Process 1 (PORT 3002)...');
  const serverProc1: ChildProcess = spawn('node', ['dist/index.js'], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'inherit',
  });

  const healthy1 = await waitForServer(`${BASE_URL}/health`);
  if (!healthy1) {
    serverProc1.kill();
    throw new Error('Process 1 failed to start.');
  }
  console.log('✅ Process 1 is healthy.');

  // 2. Fetch suppliers and get a product ID
  const supRes = await axios.get(`${BASE_URL}/suppliers`);
  const suppliers = supRes.data.suppliers;
  const testSupplier = suppliers[0];
  const testProduct = testSupplier.products[0];
  const originalStock = testProduct.stockAvailable;
  const newStock = 7777;

  console.log(`[Step 2] Updating stock for ${testProduct.name} at ${testSupplier.name} to ${newStock}...`);
  await axios.put(`${BASE_URL}/suppliers/${testSupplier.supplierId}/products/${testProduct.productId}/stock`, {
    stockAvailable: newStock,
  });

  // 3. Create test purchase order with explicit test order ID
  const testOrderId = `PO-MULTIPROCESS-${Math.floor(1000 + Math.random() * 9000)}`;
  console.log(`[Step 3] Creating test purchase order ${testOrderId}...`);
  await axios.post(`${BASE_URL}/restock/approve`, {
    productId: testProduct.productId,
    productName: testProduct.name,
    supplierId: testSupplier.supplierId,
    quantity: 125,
    orderId: testOrderId,
  });

  // 4. Terminate Process 1 completely
  console.log('[Step 4] Terminating Backend Process 1 completely...');
  serverProc1.kill();
  await sleep(1500);

  // 5. Start Process 2 (Brand new Node instance)
  console.log('[Step 5] Starting Backend Process 2 (Fresh Node process)...');
  const serverProc2: ChildProcess = spawn('node', ['dist/index.js'], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'inherit',
  });

  const healthy2 = await waitForServer(`${BASE_URL}/health`);
  if (!healthy2) {
    serverProc2.kill();
    throw new Error('Process 2 failed to start.');
  }
  console.log('✅ Process 2 is healthy.');

  // 6. Verify data persistence across process restart
  console.log('[Step 6] Verifying data persistence via HTTP query to Process 2...');
  const verifySupRes = await axios.get(`${BASE_URL}/suppliers`);
  const reloadedSuppliers = verifySupRes.data.suppliers;
  const reloadedProduct = reloadedSuppliers
    .find((s: any) => s.supplierId === testSupplier.supplierId)
    ?.products.find((p: any) => p.productId === testProduct.productId);

  const verifyOrdRes = await axios.get(`${BASE_URL}/orders`);
  const reloadedOrders = verifyOrdRes.data.orders;
  const foundOrder = reloadedOrders.find((o: any) => o.orderId === testOrderId);

  console.log(`Reloaded stock value: ${reloadedProduct?.stockAvailable}`);
  console.log(`Found test order ${testOrderId}: ${foundOrder ? 'YES' : 'NO'}`);

  if (reloadedProduct?.stockAvailable !== newStock) {
    serverProc2.kill();
    throw new Error(`Multi-process persistence test failed: Stock did not persist (expected ${newStock}, got ${reloadedProduct?.stockAvailable}).`);
  }

  if (!foundOrder) {
    serverProc2.kill();
    throw new Error(`Multi-process persistence test failed: Purchase order ${testOrderId} did not persist.`);
  }

  // 7. Cleanup test data
  console.log('[Step 7] Cleaning up test data...');
  await axios.put(`${BASE_URL}/suppliers/${testSupplier.supplierId}/products/${testProduct.productId}/stock`, {
    stockAvailable: originalStock,
  });

  // Terminate Process 2
  serverProc2.kill();

  console.log('================================================================');
  console.log('🏁 MULTI-PROCESS PERSISTENCE TEST PASSED SUCCESSFULLY!');
  console.log('================================================================');
}

runMultiProcessTest().catch(err => {
  console.error('❌ Multi-process test failed:', err);
  process.exit(1);
});
