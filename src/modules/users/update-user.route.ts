import type { FastifyInstance } from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { requireAdmin } from '../auth/auth.middleware.js';
import { uidParamsSchema, updateUserSchema } from './users.schemas.js';
import type { UsersService } from './users.service.js';

export async function registerUpdateUserRoute(
  app: FastifyInstance,
  dependencies: { auth: Auth; usersService: UsersService }
) {
  const preHandler = requireAdmin(dependencies.auth);

  app.patch('/users/:uid', { preHandler }, async (request) => {
    const { uid } = uidParamsSchema.parse(request.params);
    const input = updateUserSchema.parse(request.body);
    const user = await dependencies.usersService.update(uid, input);
    return { user };
  });
}
