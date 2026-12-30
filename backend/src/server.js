import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { ensureDefaultAdmin } from './services/authService.js';

async function main() {
  await prisma.$connect();
  await ensureDefaultAdmin();
  app.listen(env.PORT, () => console.log(`[api] http://localhost:${env.PORT}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
