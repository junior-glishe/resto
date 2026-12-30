import { z } from 'zod';
export const createReviewSchema = z.object({
  body: z.object({
    dishId: z.string().uuid(),
    authorName: z.string().trim().min(2).max(120),
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(2).max(1000),
  }),
  params: z.object({}), query: z.object({}),
});
export const listReviewsSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({ dishId: z.string().uuid() }),
});
export const reviewIdSchema = z.object({ params: z.object({ id: z.string().uuid() }), body: z.object({}).optional(), query: z.object({}).optional() });
