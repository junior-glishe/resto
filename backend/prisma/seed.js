import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import 'dotenv/config';

const prisma = new PrismaClient();

const categories = [
  { name: 'Tout', imageUrl: 'https://i.pinimg.com/736x/61/8e/00/618e001f5da36737d426d1fa77cd0708.jpg', sortOrder: 0, isSystem: true },
];

const banners = [
  { eyebrow: 'Bien manger', titleHtml: 'Bon goût.<br>Bonne humeur.<br><span class="text-or">Beaux souvenirs.</span>', body: 'Des produits frais, des saveurs uniques et des moments inoubliables.', imageUrl: 'https://i.pinimg.com/736x/61/8e/00/618e001f5da36737d426d1fa77cd0708.jpg', sortOrder: 0 },
  { eyebrow: 'Comme au pays', titleHtml: 'Riz jollof.<br>Poulet épicé.<br><span class="text-or">Pur plaisir.</span>', body: 'Le grand classique d’Afrique de l’Ouest, préparé à la commande.', imageUrl: 'https://i.pinimg.com/1200x/dc/a6/e5/dca6e5e2eff4d2ebc02cade96ba5e4ea.jpg', sortOrder: 1 },
  { eyebrow: 'Fait maison', titleHtml: 'Mafé doux.<br>Sauce riche.<br><span class="text-or">Cœur content.</span>', body: 'Une sauce arachide mijotée lentement.', imageUrl: 'https://i.pinimg.com/1200x/04/20/ad/0420ad0f8ce4f5989ae58606b665f82e.jpg', sortOrder: 2 },
  { eyebrow: 'À la braise', titleHtml: 'Feu vif.<br>Peau dorée.<br><span class="text-or">Vrai parfum.</span>', body: 'Notre poulet mariné, grillé sous vos yeux.', imageUrl: 'https://i.pinimg.com/1200x/54/53/25/545325774aae8aed95b172a1430118bd.jpg', sortOrder: 3 },
];

async function main() {
  const username = (process.env.ADMIN_DEFAULT_USERNAME || 'admin').toLowerCase();
  const password = process.env.ADMIN_DEFAULT_PASSWORD || 'changez-moi-vite-2026!';
  const existing = await prisma.user.findFirst();
  if (!existing) {
    await prisma.user.create({ data: { username, passwordHash: await argon2.hash(password, { type: argon2.argon2id }), role: 'ADMIN' } });
    console.log('admin créé:', username);
  }
  const settings = await prisma.siteSetting.findFirst();
  if (!settings) await prisma.siteSetting.create({ data: { promoPercent: 20, deliveryFeeCfa: 1000, stepDurationMs: 12000 } });
  for (const c of categories) await prisma.category.upsert({ where: { name: c.name }, update: {}, create: c });
  if ((await prisma.banner.count()) === 0) await prisma.banner.createMany({ data: banners });
  console.log('seed ok');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
