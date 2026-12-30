import { z } from 'zod';

const username = z.string().trim().min(3).max(50).transform((v) => v.toLowerCase());
const password = z.string().min(8).max(128);

export const loginSchema = z.object({
  body: z.object({ username, password: z.string().min(1).max(128) }),
  params: z.object({}),
  query: z.object({}),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1).max(128),
    newPassword: password,
  }).refine((d) => d.currentPassword !== d.newPassword, { message: 'Le nouveau mot de passe doit être différent.', path: ['newPassword'] }),
  params: z.object({}),
  query: z.object({}),
});
