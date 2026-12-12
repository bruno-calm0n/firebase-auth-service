import type { FastifyInstance } from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { requireAdmin } from '../auth/auth.middleware.js';
import { uidParamsSchema } from './users.schemas.js';
import type { UsersService } from './users.service.js';

export async function registerDeleteUserRoute(
  app: FastifyInstance,
  dependencies: { auth: Auth; usersService: UsersService }
) {
  const preHandler = requireAdmin(dependencies.auth);

  app.delete('/users/:uid', { preHandler }, async (request, reply) => {
    const { uid } = uidParamsSchema.parse(request.params);
    await dependencies.usersService.remove(uid);
    return reply.status(204).send();
  });
}
