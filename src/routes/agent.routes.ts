import { Router, Request, Response } from 'express';
import { agentService } from '../services/agent.service.js';
import { suppliersService } from '../services/suppliers.service.js';
import { hindsightService } from '../services/hindsight.service.js';
import { inventoryService } from '../services/inventory.service.js';
import { executeRecordSupplierExperience } from '../tools/recordSupplierExperience.js';

export const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'VendorLens API', timestamp: new Date().toISOString() });
});

router.get('/suppliers', async (req: Request, res: Response) => {
  try {
    const suppliers = await suppliersService.getAllSuppliers();
    res.json({ suppliers });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/suppliers/:supplierId/products/:productId/stock', async (req: Request, res: Response) => {
  try {
    const { supplierId, productId } = req.params;
    const { stockAvailable } = req.body;
    const updatedProduct = await suppliersService.updateProductStock(supplierId, productId, Number(stockAvailable));
    if (!updatedProduct) {
      return res.status(404).json({ error: 'Product or supplier not found' });
    }
    const supplier = await suppliersService.getSupplierById(supplierId);
    res.json({ success: true, product: updatedProduct, supplier });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/orders', async (req: Request, res: Response) => {
  try {
    const orders = await suppliersService.getAllOrders();
    res.json({ orders });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/inventory', async (req: Request, res: Response) => {
  try {
    const suppliers = await suppliersService.getAllSuppliers();
    const inventory = suppliers.flatMap(s => s.products.map(p => ({
      supplierId: s.supplierId,
      supplierName: s.name,
      ...p,
    })));
    res.json({ inventory });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/restock/approve', async (req: Request, res: Response) => {
  try {
    const { productId, productName, supplierId, quantity, orderId: customOrderId } = req.body;
    if (!productId || !supplierId || !quantity) {
      return res.status(400).json({ error: 'productId, supplierId, and quantity are required' });
    }

    const supplier = await suppliersService.getSupplierById(supplierId);
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    const product = supplier.products.find(p => p.productId === productId) || supplier.products[0];
    const totalCostUSD = product.priceUSD * quantity;

    const orderId = customOrderId || `PO-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderRecord = {
      orderId,
      supplierId: supplier.supplierId,
      supplierName: supplier.name,
      productName: product.name,
      quantity: Number(quantity),
      totalCostUSD,
      orderedAt: new Date().toISOString().split('T')[0],
      status: 'pending' as const,
      notes: 'AI-assisted restock order approved by owner. Internal purchase request.',
    };

    await suppliersService.addOrder(orderRecord);

    await hindsightService.retain(
      `Approved restock purchase order ${orderRecord.orderId} for ${quantity} units of ${product.name} with ${supplier.name}.`,
      { supplierId: supplier.supplierId, orderId: orderRecord.orderId, action: 'restock_approval' },
      'procurement_restock'
    );

    res.json({
      success: true,
      message: `Restock purchase order ${orderRecord.orderId} successfully created and submitted for ${supplier.name}.`,
      order: orderRecord,
    });
  } catch (error: any) {
    console.error('Restock approval error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

router.get('/profile', async (req: Request, res: Response) => {
  try {
    const profile = await inventoryService.getProfile();
    res.json({ profile });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/profile', async (req: Request, res: Response) => {
  try {
    const updated = await inventoryService.updateProfile(req.body);
    res.json({ success: true, profile: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to update profile' });
  }
});

router.post('/chat', async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const result = await agentService.runAgent(message, history || []);
    res.json(result);
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

router.post('/experiences', async (req: Request, res: Response) => {
  try {
    const result = await executeRecordSupplierExperience(req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Experience recording error:', error);
    res.status(400).json({ error: error.message || 'Invalid experience data' });
  }
});

router.post('/reset', async (req: Request, res: Response) => {
  try {
    await suppliersService.resetData();
    hindsightService.resetMemories();
    res.json({ success: true, message: 'VendorLens state and Hindsight memories reset to initial demo state.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
