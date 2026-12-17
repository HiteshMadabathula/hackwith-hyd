import { PrismaClient } from '@prisma/client';
import { initialSuppliers, initialOrders } from '../src/data/suppliers.data.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding VendorLens SQLite database...');

  // 1. Seed Suppliers & Products (Idempotent upsert)
  for (const sup of initialSuppliers) {
    await prisma.supplier.upsert({
      where: { supplierId: sup.supplierId },
      update: {
        name: sup.name,
        description: sup.description,
        contactEmail: sup.contactEmail,
        qualityRating: sup.metrics.qualityRating,
        deliveryReliabilityPercent: sup.metrics.deliveryReliabilityPercent,
        deliverySpeedDays: sup.metrics.deliverySpeedDays,
        priceScore: sup.metrics.priceScore,
      },
      create: {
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

    // Seed Products for this supplier
    for (const prod of sup.products) {
      // Check if product exists for this supplier and product ID or name
      const existingProduct = await prisma.product.findFirst({
        where: {
          supplierId: sup.supplierId,
          name: prod.name,
        },
      });

      if (!existingProduct) {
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
  }

  // 2. Seed Order Records (Idempotent upsert)
  for (const ord of initialOrders) {
    await prisma.orderRecord.upsert({
      where: { orderId: ord.orderId },
      update: {},
      create: {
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

  // 3. Seed User Profile (Idempotent upsert)
  await prisma.userProfile.upsert({
    where: { id: 'primary' },
    update: {},
    create: {
      id: 'primary',
      name: 'Hitesh Ram',
      email: 'hitesh.ram@vendorlens.ai',
      role: 'Procurement Director',
      avatarUrl: '',
      autoRestockAlerts: true,
      emailNotifications: true,
      language: 'en',
    },
  });

  // 4. Seed Default Memories (Idempotent upsert)
  const defaultMemories = [
    {
      id: 'mem-001',
      content: 'VoltCraft Electricals (SUP-A) delivered order ORD-101 4 days late, causing project timeline slippage.',
      category: 'delivery',
      metadata: JSON.stringify({ supplierId: 'SUP-A', supplierName: 'VoltCraft Electricals', sentiment: 'negative' }),
      createdAt: '2026-10-18',
    },
    {
      id: 'mem-002',
      content: 'PowerLine Solutions (SUP-B) delivered order ORD-102 1 day early in pristine condition with great communication.',
      category: 'delivery_quality',
      metadata: JSON.stringify({ supplierId: 'SUP-B', supplierName: 'PowerLine Solutions', sentiment: 'positive' }),
      createdAt: '2026-11-02',
    },
    {
      id: 'mem-003',
      content: 'ElectroMax Trading (SUP-C) supplied order ORD-103 with 15% defective switches that had faulty spring mechanisms.',
      category: 'quality',
      metadata: JSON.stringify({ supplierId: 'SUP-C', supplierName: 'ElectroMax Trading', sentiment: 'negative' }),
      createdAt: '2026-11-12',
    },
  ];

  for (const mem of defaultMemories) {
    await prisma.memory.upsert({
      where: { id: mem.id },
      update: {},
      create: mem,
    });
  }

  console.log('✅ Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
