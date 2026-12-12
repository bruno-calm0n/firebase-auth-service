import type { FastifyInstance } from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { requireAdmin } from '../auth/auth.middleware.js';
import { createUserSchema } from './users.schemas.js';
import type { UsersService } from './users.service.js';

export async function registerCreateUserRoute(
  app: FastifyInstance,
  dependencies: { auth: Auth; usersService: UsersService }
) {
  const preHandler = requireAdmin(dependencies.auth);
  const routePrefix = '/users';


  if (app.hasRoute(`${routePrefix}`)) {
    throw new Error(`Route ${routePrefix} already exists`);
  }
  app.post(`${routePrefix}`, { preHandler }, async (request, reply) => {
    const input = createUserSchema.parse(request.body);
    const user = await dependencies.usersService.create(input);
    return reply.status(201).send({ user });
  });
}
