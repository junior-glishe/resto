import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';

export const createReview = async (input) => {
  const dish = await prisma.dish.findUnique({ where: { id: input.dishId } });
  if (!dish || !dish.isActive || dish.deletedAt) throw new HttpError(404, 'Plat introuvable.');
  return prisma.review.create({ data: input });
};
export const listPublicReviews = async (dishId) => {
  const dish = await prisma.dish.findUnique({ where: { id: dishId }, select: { id: true, isActive: true, deletedAt: true } });
  if (!dish || !dish.isActive || dish.deletedAt) throw new HttpError(404, 'Plat introuvable.');
  const [items, agg] = await Promise.all([
    prisma.review.findMany({ where: { dishId, isVisible: true }, select: { id: true, authorName: true, rating: true, comment: true, createdAt: true }, orderBy: { createdAt: 'desc' } }),
    prisma.review.aggregate({ where: { dishId, isVisible: true }, _avg: { rating: true }, _count: { rating: true } }),
  ]);
  return { items, average: agg._avg.rating ? Number(agg._avg.rating.toFixed(1)) : 0, count: agg._count.rating };
};
export const listReviews = () => prisma.review.findMany({ include: { dish: { select: { name: true } } }, orderBy: { createdAt: 'desc' } });
export const deleteReview = async (id) => {
  await prisma.review.findUniqueOrThrow({ where: { id } }).catch(() => { throw new HttpError(404, 'Avis introuvable.'); });
  await prisma.review.delete({ where: { id } });
};
