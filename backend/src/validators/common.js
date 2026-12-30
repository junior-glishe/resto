import { z } from 'zod';

export const idParam = z.object({ params: z.object({ id: z.string().uuid() }) });
export const empty = z.object({ body: z.object({}).passthrough().optional(), query: z.object({}).passthrough().optional(), params: z.object({}).passthrough().optional() });
