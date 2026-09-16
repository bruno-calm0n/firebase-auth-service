import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Auth } from 'firebase-admin/auth';

import { buildApp } from '../src/app.js';

const adminClaims = {
  uid: 'admin-uid',
  admin: true
};

function makeAuth(verifyIdToken = vi.fn().mockResolvedValue(adminClaims)) {
  return { verifyIdToken } as unknown as Auth;
}

function makeUsersService() {
  return {
    create: vi.fn().mockResolvedValue({ uid: 'new-user' }),
    get: vi.fn().mockResolvedValue({ uid: 'user-uid' }),
    update: vi.fn().mockResolvedValue({ uid: 'user-uid' }),
    remove: vi.fn().mockResolvedValue(undefined),
    list: vi.fn().mockResolvedValue({ users: [] })
  };
}

describe('API', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports health without authentication', async () => {
    const app = buildApp({ auth: makeAuth(), usersService: makeUsersService() });

    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
    await app.close();
  });

  it('rejects user management without a Bearer token', async () => {
    const app = buildApp({ auth: makeAuth(), usersService: makeUsersService() });

    const response = await app.inject({ method: 'GET', url: '/users' });

    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ error: 'unauthorized' });
    await app.close();
  });

  it('rejects authenticated users without the admin claim', async () => {
    const auth = makeAuth(vi.fn().mockResolvedValue({ uid: 'user-uid', admin: false }));
    const app = buildApp({ auth, usersService: makeUsersService() });

    const response = await app.inject({
      method: 'GET',
      url: '/users',
      headers: { authorization: 'Bearer valid-token' }
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ error: 'forbidden' });
    await app.close();
  });

  it('creates a user for an admin and validates the payload', async () => {
    const usersService = makeUsersService();
    const app = buildApp({ auth: makeAuth(), usersService });

    const response = await app.inject({
      method: 'POST',
      url: '/users',
      headers: { authorization: 'Bearer valid-token' },
      payload: { email: 'new@example.com', password: 'secret123' }
    });

    expect(response.statusCode).toBe(201);
    expect(usersService.create).toHaveBeenCalledWith({
      email: 'new@example.com',
      password: 'secret123'
    });
    await app.close();
  });
});