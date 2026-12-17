import { PrismaClient } from '@prisma/client';
import { Supplier, Product, OrderRecord, initialSuppliers, initialOrders } from '../data/suppliers.data.js';

const prisma = new PrismaClient();

class SuppliersService {
  public async getAllSuppliers(): Promise<Supplier[]> {
    const dbSuppliers = await prisma.supplier.findMany({
      include: { products: true },
    });
    return dbSuppliers.map(s => ({
      supplierId: s.supplierId,
      name: s.name,
      description: s.description,
      contactEmail: s.contactEmail,
      metrics: {
        qualityRating: s.qualityRating,
        deliveryReliabilityPercent: s.deliveryReliabilityPercent,
        deliverySpeedDays: s.deliverySpeedDays,
        priceScore: s.priceScore,
      },
      products: s.products.map(p => ({
        productId: p.productId,
        name: p.name,
        category: p.category,
        priceUSD: p.priceUSD,
        unit: p.unit,
        stockAvailable: p.stockAvailable,
      })),
    }));
  }

  public async getSupplierById(supplierId: string): Promise<Supplier | undefined> {
    const suppliers = await this.getAllSuppliers();
    return suppliers.find(s => s.supplierId === supplierId || s.name.toLowerCase().includes(supplierId.toLowerCase()));
  }

  public async searchSuppliers(productQuery: string, minStock?: number): Promise<{ supplier: Supplier; product: Product }[]> {
    const suppliers = await this.getAllSuppliers();
    const results: { supplier: Supplier; product: Product }[] = [];
    const q = productQuery.toLowerCase();

    for (const supplier of suppliers) {
      for (const product of supplier.products) {
        const matchesProduct = product.name.toLowerCase().includes(q) || product.category.toLowerCase().includes(q);
        const matchesStock = minStock ? product.stockAvailable >= minStock : true;

        if (matchesProduct && matchesStock) {
          results.push({ supplier, product });
        }
      }
    }
    return results;
  }

  public async getOrdersForSupplier(supplierId: string): Promise<OrderRecord[]> {
    const orders = await prisma.orderRecord.findMany({
      where: { supplierId },
    });
    const mapped = orders.map(o => ({
      orderId: o.orderId,
      supplierId: o.supplierId,
      supplierName: o.supplierName,
      productName: o.productName,
      quantity: o.quantity,
      totalCostUSD: o.totalCostUSD,
      orderedAt: o.orderedAt,
      status: o.status as any,
      notes: o.notes,
    }));
    return mapped.sort((a, b) => b.orderedAt.localeCompare(a.orderedAt) || b.orderId.localeCompare(a.orderId));
  }

  public async getAllOrders(): Promise<OrderRecord[]> {
    const orders = await prisma.orderRecord.findMany();
    const mapped = orders.map(o => ({
      orderId: o.orderId,
      supplierId: o.supplierId,
      supplierName: o.supplierName,
      productName: o.productName,
      quantity: o.quantity,
      totalCostUSD: o.totalCostUSD,
      orderedAt: o.orderedAt,
      status: o.status as any,
      notes: o.notes,
    }));
    return mapped.sort((a, b) => b.orderedAt.localeCompare(a.orderedAt) || b.orderId.localeCompare(a.orderId));
  }

  public async addOrder(order: OrderRecord): Promise<void> {
    await prisma.orderRecord.upsert({
      where: { orderId: order.orderId },
      update: {},
      create: {
        orderId: order.orderId,
        supplierId: order.supplierId,
        supplierName: order.supplierName,
        productName: order.productName,
        quantity: order.quantity,
        totalCostUSD: order.totalCostUSD,
        orderedAt: order.orderedAt,
        status: order.status,
        notes: order.notes,
      },
    });
  }

  public async updateProductStock(supplierId: string, productId: string, stockAvailable: number): Promise<Product | null> {
    const updated = await prisma.product.update({
      where: { productId },
      data: { stockAvailable },
    });
    return {
      productId: updated.productId,
      name: updated.name,
      category: updated.category,
      priceUSD: updated.priceUSD,
      unit: updated.unit,
      stockAvailable: updated.stockAvailable,
    };
  }

  public async updateSupplierMetrics(supplierId: string, updates: Partial<Supplier['metrics']>): Promise<void> {
    await prisma.supplier.update({
      where: { supplierId },
      data: {
        qualityRating: updates.qualityRating,
        deliveryReliabilityPercent: updates.deliveryReliabilityPercent,
        deliverySpeedDays: updates.deliverySpeedDays,
        priceScore: updates.priceScore,
      },
    });
  }

  public async resetData(): Promise<void> {
    await prisma.orderRecord.deleteMany();
    await prisma.product.deleteMany();
    await prisma.supplier.deleteMany();

    for (const sup of initialSuppliers) {
      await prisma.supplier.create({
        data: {
          supplierId: sup.supplierId,
          name: sup.name,
          description: sup.description,
          contactEmail: sup.contactEmail,
          qualityRating: sup.metrics.qualityRating,
          deliveryReliabilityPercent: sup.metrics.deliveryReliabilityPercent,
          deliverySpeedDays: sup.metrics.deliverySpeedDays,
          priceScore: sup.metrics.priceScore,
        },
      });

      for (const prod of sup.products) {
        await prisma.product.create({
          data: {
            supplierId: sup.supplierId,
            name: prod.name,
            category: prod.category,
            priceUSD: prod.priceUSD,
            unit: prod.unit,
            stockAvailable: prod.stockAvailable,
          },
        });
      }
    }

    for (const ord of initialOrders) {
      await prisma.orderRecord.create({
        data: {
          orderId: ord.orderId,
          supplierId: ord.supplierId,
          supplierName: ord.supplierName,
          productName: ord.productName,
          quantity: ord.quantity,
          totalCostUSD: ord.totalCostUSD,
          orderedAt: ord.orderedAt,
          status: ord.status,
          notes: ord.notes,
        },
      });
    }
  }
}

export const suppliersService = new SuppliersService();
export { SuppliersService };
