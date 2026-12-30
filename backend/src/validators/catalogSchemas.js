import { z } from 'zod';

const imageUrl = z.string().trim().max(2_000_000).optional().nullable().or(z.literal(''));
const id = z.object({ params: z.object({ id: z.string().uuid() }), body: z.object({}).passthrough().optional(), query: z.object({}).optional() });

export const createDishSchema = z.object({
  body: z.object({
    categoryId: z.string().uuid(),
    name: z.string().trim().min(2).max(160),
    description: z.string().trim().min(2).max(1000),
    priceCfa: z.number().int().min(0).max(5_000_000),
    tag: z.string().trim().max(60).optional().nullable(),
    ratingLabel: z.string().trim().max(40).optional().nullable(),
    imageUrl: imageUrl,
    isActive: z.boolean().optional(),
  }),
  params: z.object({}), query: z.object({}),
});
export const updateDishSchema = z.object({ body: createDishSchema.shape.body.partial(), params: z.object({ id: z.string().uuid() }), query: z.object({}) });
export const dishIdSchema = id;

export const createCategorySchema = z.object({
  body: z.object({ name: z.string().trim().min(2).max(80), imageUrl: imageUrl, sortOrder: z.number().int().min(0).optional() }),
  params: z.object({}), query: z.object({}),
});
export const updateCategorySchema = z.object({ body: createCategorySchema.shape.body.partial(), params: z.object({ id: z.string().uuid() }), query: z.object({}) });

export const createBannerSchema = z.object({
  body: z.object({
    eyebrow: z.string().trim().min(1).max(120),
    titleHtml: z.string().trim().min(1).max(500),
    body: z.string().trim().min(1).max(1000),
    imageUrl: z.string().trim().min(1).max(2_000_000),
    sortOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({}), query: z.object({}),
});
export const updateBannerSchema = z.object({ body: createBannerSchema.shape.body.partial(), params: z.object({ id: z.string().uuid() }), query: z.object({}) });

export const updateSettingsSchema = z.object({
  body: z.object({
    promoPercent: z.number().int().min(0).max(100),
    deliveryFeeCfa: z.number().int().min(0).max(100000),
    stepDurationMs: z.number().int().min(1000).max(86400000),
  }),
  params: z.object({}), query: z.object({}),
});
