import type { FastifyInstance } from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { requireAdmin } from '../auth/auth.middleware.js';
import { uidParamsSchema } from './users.schemas.js';
import type { UsersService } from './users.service.js';

export async function registerGetUserRoute(
  app: FastifyInstance,
  dependencies: { auth: Auth; usersService: UsersService }
) {
  const preHandler = requireAdmin(dependencies.auth);

  app.get('/users/:uid', { preHandler }, async (request) => {
    const { uid } = uidParamsSchema.parse(request.params);
    const user = await dependencies.usersService.get(uid);
    return { user };
  });
}
