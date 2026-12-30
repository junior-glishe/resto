import { z } from 'zod';

export const createDeliveryUserSchema = z.object({
  body: z.object({
    username: z.string().trim().min(3).max(50),
    password: z.string().min(8).max(128),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const toggleDeliveryUserSchema = z.object({
  body: z.object({ isActive: z.boolean() }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

export const updateDeliveryUserSchema = z.object({
  body: z.object({
    username: z.string().trim().min(3).max(50).optional(),
    password: z.string().min(8).max(128).optional(),
    isActive: z.boolean().optional(),
  }).refine(v => v.username !== undefined || v.password !== undefined || v.isActive !== undefined, { message: 'Aucune modification.' }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

export const assignOrderSchema = z.object({
  body: z.object({ assignedToId: z.string().uuid().nullable().optional() }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

export const locationSchema = z.object({
  body: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

export const codeParamSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ code: z.string().trim().min(4).max(30) }),
  query: z.object({}),
});

export const idParamSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

export const deliveryStatusSchema = z.object({
  body: z.object({ status: z.enum(['OUT_FOR_DELIVERY','COMPLETED']) }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});
