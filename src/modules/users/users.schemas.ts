import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).optional(),
  displayName: z.string().trim().min(1).max(200).optional(),
  phoneNumber: z.string().trim().min(3).max(30).optional(),
  disabled: z.boolean().optional()
}).strict();

export const updateUserSchema = createUserSchema.partial();

export const uidParamsSchema = z.object({
  uid: z.string().trim().min(1).max(128)
}).strict();

export const listUsersQuerySchema = z.object({
  pageToken: z.string().trim().min(1).optional(),
  maxResults: z.coerce.number().int().min(1).max(1000).default(100)
}).strict();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;