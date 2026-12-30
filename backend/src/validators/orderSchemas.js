import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().max(40).optional().nullable(),
    tableNumber: z.string().trim().max(20).optional().nullable(),
    mode: z.enum(['DELIVERY', 'PICKUP', 'DINE_IN']),
    address: z.string().trim().max(255).optional().nullable(),
    note: z.string().trim().max(500).optional().nullable(),
    paymentMethod: z.enum(['CASH', 'MOBILE_MONEY']),
    items: z.array(z.object({
      dishId: z.string().uuid(),
      quantity: z.number().int().min(1).max(50),
    })).min(1).max(50),
  }).superRefine((d, ctx) => {
    if (d.mode === 'DELIVERY' && !d.address) ctx.addIssue({ code: 'custom', path: ['address'], message: "L'adresse est requise pour la livraison." });
    if (d.mode === 'DELIVERY' && (!d.phone || d.phone.trim().length < 6)) ctx.addIssue({ code: 'custom', path: ['phone'], message: "Le téléphone est requis." });
    if ((d.mode === 'DINE_IN' || d.mode === 'PICKUP') && (!d.tableNumber || !d.tableNumber.trim())) ctx.addIssue({ code: 'custom', path: ['tableNumber'], message: "Le numéro de table est requis." });
  }),
  params: z.object({}),
  query: z.object({}),
});

export const listOrdersSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({
    status: z.enum(['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','READY','COMPLETED','CANCELLED']).optional(),
    q: z.string().trim().max(100).optional(),
  }),
});

export const getOrderSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ code: z.string().trim().min(4).max(30) }),
  query: z.object({}),
});

export const trackOrdersSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}),
  query: z.object({ phone: z.string().trim().min(6).max(40) }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['RECEIVED','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','READY','COMPLETED','CANCELLED']),
    note: z.string().trim().max(500).optional().nullable(),
  }),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});

export const orderIdSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}),
});
