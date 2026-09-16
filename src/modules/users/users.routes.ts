import type { FastifyInstance } from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { requireAdmin } from '../auth/auth.middleware.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  uidParamsSchema,
  updateUserSchema
} from './users.schemas.js';
import type { UsersService } from './users.service.js';

export async function registerUsersRoutes(
  app: FastifyInstance,
  dependencies: { auth: Auth; usersService: UsersService }
) {
  const preHandler = requireAdmin(dependencies.auth);

  app.post('/users', { preHandler }, async (request, reply) => {
    const input = createUserSchema.parse(request.body);
    const user = await dependencies.usersService.create(input);
    return reply.status(201).send({ user });
  });

  app.get('/users', { preHandler }, async (request) => {
    const query = listUsersQuerySchema.parse(request.query);
    return dependencies.usersService.list(query.maxResults, query.pageToken);
  });

  app.get('/users/:uid', { preHandler }, async (request) => {
    const { uid } = uidParamsSchema.parse(request.params);
    const user = await dependencies.usersService.get(uid);
    return { user };
  });

  app.patch('/users/:uid', { preHandler }, async (request) => {
    const { uid } = uidParamsSchema.parse(request.params);
    const input = updateUserSchema.parse(request.body);
    const user = await dependencies.usersService.update(uid, input);
    return { user };
  });

  app.delete('/users/:uid', { preHandler }, async (request, reply) => {
    const { uid } = uidParamsSchema.parse(request.params);
    await dependencies.usersService.remove(uid);
    return reply.status(204).send();
  });
}