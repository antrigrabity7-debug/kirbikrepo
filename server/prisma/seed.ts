import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@readzoon.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@readzoon.com',
      password: hashedPassword,
      role: 'ADMIN',
      emailVerified: true,
    },
  });
  console.log('✅ Admin user created (admin@readzoon.com / admin123)');

  // Create categories
  const categories = [
    { name: 'Fiction', slug: 'fiction' },
    { name: 'Non-Fiction', slug: 'non-fiction' },
    { name: 'Science & Technology', slug: 'science-technology' },
    { name: 'Business & Finance', slug: 'business-finance' },
    { name: 'Self-Help', slug: 'self-help' },
    { name: 'Children & Young Adult', slug: 'children-young-adult' },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }
  console.log(`✅ ${categories.length} categories created`);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
