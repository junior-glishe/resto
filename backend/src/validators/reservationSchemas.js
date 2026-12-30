import { z } from 'zod';

export const createReservationSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(6).max(40),
    reservationAt: z.string().datetime({ offset: true }).or(z.string().min(10)),
    partySize: z.number().int().min(1).max(50),
    note: z.string().trim().max(500).optional().nullable(),
  }),
  params: z.object({}), query: z.object({}),
});
export const updateReservationSchema = z.object({
  body: z.object({ status: z.enum(['PENDING','CONFIRMED','REFUSED','CANCELLED']) }),
  params: z.object({ id: z.string().uuid() }), query: z.object({}),
});
export const idSchema = z.object({ params: z.object({ id: z.string().uuid() }), body: z.object({}).optional(), query: z.object({}).optional() });
