import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Resetting Database...');
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});

  console.log('Seeding Products...');
  await prisma.product.create({
    data: {
      id: 101,
      name: 'Bamboo Toothbrush (Pack of 4)',
      price: 299,
      image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400&q=80',
    },
  });

  await prisma.product.create({
    data: {
      id: 102,
      name: 'Reusable Cotton Produce Bags',
      price: 450,
      image: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=400&q=80',
    },
  });

  console.log('Database heavily seeded with mock products! ✅');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
