import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().positive().default(3333),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().min(1).optional(),
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_CLIENT_EMAIL: z.string().email().optional(),
  FIREBASE_PRIVATE_KEY: z.string().min(1).optional()
}).superRefine((value, context) => {
  const hasApplicationCredentials = Boolean(value.GOOGLE_APPLICATION_CREDENTIALS);
  const hasExplicitCredentials = Boolean(value.FIREBASE_CLIENT_EMAIL && value.FIREBASE_PRIVATE_KEY);

  if (!hasApplicationCredentials && !hasExplicitCredentials) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Configure GOOGLE_APPLICATION_CREDENTIALS ou as credenciais explícitas do Firebase.'
    });
  }

  if (value.FIREBASE_CLIENT_EMAIL && !value.FIREBASE_PRIVATE_KEY) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['FIREBASE_PRIVATE_KEY'],
      message: 'FIREBASE_PRIVATE_KEY é obrigatória quando FIREBASE_CLIENT_EMAIL é informada.'
    });
  }

  if (value.FIREBASE_PRIVATE_KEY && !value.FIREBASE_CLIENT_EMAIL) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['FIREBASE_CLIENT_EMAIL'],
      message: 'FIREBASE_CLIENT_EMAIL é obrigatória quando FIREBASE_PRIVATE_KEY é informada.'
    });
  }
});

export const env = envSchema.parse(process.env);