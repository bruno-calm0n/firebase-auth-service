import type { FastifyInstance } from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { requireAdmin } from '../auth/auth.middleware.js';
import { listUsersQuerySchema } from './users.schemas.js';
import type { UsersService } from './users.service.js';

export async function registerListUsersRoute(
  app: FastifyInstance,
  dependencies: { auth: Auth; usersService: UsersService }
) {
  const preHandler = requireAdmin(dependencies.auth);

  app.get('/users', { preHandler }, async (request) => {
    const query = listUsersQuerySchema.parse(request.query);
    return dependencies.usersService.list(query.maxResults, query.pageToken);
  });
}
