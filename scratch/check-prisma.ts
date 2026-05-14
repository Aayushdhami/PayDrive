import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    console.log('Connected successfully');
    await prisma.$disconnect();
  } catch (e) {
    console.error('Connection failed', e);
  }
}

main();
