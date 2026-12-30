import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';

export const createReview = async (input) => {
  const dish = await prisma.dish.findUnique({ where: { id: input.dishId } });
  if (!dish || !dish.isActive || dish.deletedAt) throw new HttpError(404, 'Plat introuvable.');
  return prisma.review.create({ data: input });
};
export const listReviews = () => prisma.review.findMany({ include: { dish: { select: { name: true } } }, orderBy: { createdAt: 'desc' } });
export const deleteReview = async (id) => {
  await prisma.review.findUniqueOrThrow({ where: { id } }).catch(() => { throw new HttpError(404, 'Avis introuvable.'); });
  await prisma.review.delete({ where: { id } });
};
