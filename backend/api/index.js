import { app } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { ensureDefaultAdmin } from '../src/services/authService.js';

let ready;
async function init() {
  if (!ready) {
    ready = (async () => {
      await prisma.$connect();
      await ensureDefaultAdmin();
    })().catch((err) => {
      ready = undefined;
      throw err;
    });
  }
  return ready;
}

export default async function handler(req, res) {
  await init();
  return app(req, res);
}
