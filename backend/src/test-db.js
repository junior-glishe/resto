import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  const result = await prisma.$queryRaw`SELECT 1 AS result`;

  console.log('✅ Connexion à Neon réussie !');
  console.log('Résultat de la requête :', result);
} catch (error) {
  console.error('❌ Échec de la connexion à Neon :');
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
