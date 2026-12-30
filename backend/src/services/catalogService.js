import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';

export const listPublicCatalog = async () => {
  const [categories, dishes, banners, settings] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
    prisma.dish.findMany({ where: { isActive: true, deletedAt: null }, include: { category: true, reviews: { where: { isVisible: true }, select: { rating: true } } }, orderBy: { createdAt: 'asc' } }),
    prisma.banner.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
    prisma.siteSetting.findFirst({ orderBy: { createdAt: 'asc' } }),
  ]);
  return { categories, dishes, banners, settings };
};

export const listDishes = () => prisma.dish.findMany({ where: { deletedAt: null }, include: { category: true }, orderBy: { createdAt: 'desc' } });
export const createDish = (data) => prisma.dish.create({ data });
export const updateDish = async (id, data) => { await prisma.dish.findUniqueOrThrow({ where: { id } }).catch(() => { throw new HttpError(404, 'Plat introuvable.'); }); return prisma.dish.update({ where: { id }, data }); };
export const deleteDish = async (id) => { await prisma.dish.findUniqueOrThrow({ where: { id } }).catch(() => { throw new HttpError(404, 'Plat introuvable.'); }); return prisma.dish.update({ where: { id }, data: { isActive: false, deletedAt: new Date() } }); };

export const listCategories = () => prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
export const createCategory = (data) => prisma.category.create({ data });
export const updateCategory = async (id, data) => prisma.category.update({ where: { id }, data });
export const deleteCategory = async (id) => {
  const cat = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { dishes: true } } } });
  if (!cat) throw new HttpError(404, 'Catégorie introuvable.');
  if (cat.isSystem) throw new HttpError(400, 'Cette catégorie est obligatoire.');
  if (cat._count.dishes > 0) throw new HttpError(400, 'Catégorie utilisée par des plats.');
  return prisma.category.delete({ where: { id } });
};

export const listBanners = () => prisma.banner.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
export const createBanner = (data) => prisma.banner.create({ data });
export const updateBanner = (id, data) => prisma.banner.update({ where: { id }, data });
export const deleteBanner = (id) => prisma.banner.delete({ where: { id } });

export const getSettings = async () => {
  const s = await prisma.siteSetting.findFirst({ orderBy: { createdAt: 'asc' } });
  if (s) return s;
  return prisma.siteSetting.create({ data: {} });
};
export const updateSettings = async (data) => {
  const s = await getSettings();
  return prisma.siteSetting.update({ where: { id: s.id }, data });
};
