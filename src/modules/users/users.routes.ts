import type { FastifyInstance } from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { registerCreateUserRoute } from './create-user.route.js';
import { registerDeleteUserRoute } from './delete-user.route.js';
import { registerGetUserRoute } from './get-user.route.js';
import { registerListUsersRoute } from './list-users.route.js';
import { registerUpdateUserRoute } from './update-user.route.js';
import type { UsersService } from './users.service.js';

export async function registerUsersRoutes(
  app: FastifyInstance,
  dependencies: { auth: Auth; usersService: UsersService }
) {
  await registerCreateUserRoute(app, dependencies);
  await registerListUsersRoute(app, dependencies);
  await registerGetUserRoute(app, dependencies);
  await registerUpdateUserRoute(app, dependencies);
  await registerDeleteUserRoute(app, dependencies);
}