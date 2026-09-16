import Fastify from 'fastify';
import type { Auth } from 'firebase-admin/auth';

import { registerUsersRoutes } from './modules/users/users.routes.js';
import { createUsersService, type UsersService } from './modules/users/users.service.js';
import { AppError } from './shared/errors.js';

export function buildApp(dependencies: { auth: Auth; usersService?: UsersService }) {
  const app = Fastify({ logger: true });
  const usersService = dependencies.usersService ?? createUsersService(dependencies.auth);

  app.get('/health', async () => ({ status: 'ok' }));
  registerUsersRoutes(app, { auth: dependencies.auth, usersService });

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: error.code,
        message: error.message
      });
    }

    if (error instanceof Error && error.name === 'ZodError') {
      return reply.status(400).send({
        error: 'validation_error',
        message: 'Os dados informados são inválidos.',
        details: error.message
      });
    }

    if (isFirebaseNotFoundError(error)) {
      return reply.status(404).send({
        error: 'not_found',
        message: 'Usuário não encontrado.'
      });
    }

    return reply.status(500).send({
      error: 'internal_server_error',
      message: 'Ocorreu um erro interno.'
    });
  });

  return app;
}

function isFirebaseNotFoundError(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === 'auth/user-not-found';
}