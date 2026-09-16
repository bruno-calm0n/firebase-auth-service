import type { Auth, DecodedIdToken } from 'firebase-admin/auth';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { AppError } from '../../shared/errors.js';

declare module 'fastify' {
  interface FastifyRequest {
    authUser: DecodedIdToken;
  }
}

function getBearerToken(request: FastifyRequest): string {
  const authorization = request.headers.authorization;
  const [scheme, token] = authorization?.split(' ') ?? [];

  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new AppError(401, 'unauthorized', 'Informe um token Bearer válido.');
  }

  return token;
}

export function requireAuthentication(auth: Auth) {
  return async (request: FastifyRequest, _reply: FastifyReply) => {
    try {
      request.authUser = await auth.verifyIdToken(getBearerToken(request));
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(401, 'unauthorized', 'Token inválido ou expirado.');
    }
  };
}

export function requireAdmin(auth: Auth) {
  const authenticate = requireAuthentication(auth);

  return async (request: FastifyRequest, reply: FastifyReply) => {
    await authenticate(request, reply);

    if (request.authUser.admin !== true) {
      throw new AppError(403, 'forbidden', 'Acesso administrativo necessário.');
    }
  };
}