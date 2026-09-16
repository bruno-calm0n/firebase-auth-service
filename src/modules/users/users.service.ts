import type { Auth, UserRecord } from 'firebase-admin/auth';

import type { CreateUserInput, UpdateUserInput } from './users.schemas.js';

export type UserSummary = {
  uid: string;
  email?: string;
  displayName?: string;
  phoneNumber?: string;
  photoURL?: string;
  disabled: boolean;
  emailVerified: boolean;
  customClaims?: Record<string, unknown>;
  metadata: {
    creationTime?: string;
    lastSignInTime?: string;
  };
};

function toUserSummary(user: UserRecord): UserSummary {
  return {
    uid: user.uid,
    ...(user.email ? { email: user.email } : {}),
    ...(user.displayName ? { displayName: user.displayName } : {}),
    ...(user.phoneNumber ? { phoneNumber: user.phoneNumber } : {}),
    ...(user.photoURL ? { photoURL: user.photoURL } : {}),
    disabled: user.disabled,
    emailVerified: user.emailVerified,
    ...(user.customClaims ? { customClaims: user.customClaims } : {}),
    metadata: {
      ...(user.metadata.creationTime ? { creationTime: user.metadata.creationTime } : {}),
      ...(user.metadata.lastSignInTime ? { lastSignInTime: user.metadata.lastSignInTime } : {})
    }
  };
}

export function createUsersService(auth: Auth) {
  return {
    async create(input: CreateUserInput) {
      return toUserSummary(await auth.createUser(input));
    },

    async get(uid: string) {
      return toUserSummary(await auth.getUser(uid));
    },

    async update(uid: string, input: UpdateUserInput) {
      return toUserSummary(await auth.updateUser(uid, input));
    },

    async remove(uid: string) {
      await auth.deleteUser(uid);
    },

    async list(maxResults: number, pageToken?: string) {
      const result = await auth.listUsers(maxResults, pageToken);
      return {
        users: result.users.map(toUserSummary),
        ...(result.pageToken ? { pageToken: result.pageToken } : {})
      };
    }
  };
}

export type UsersService = ReturnType<typeof createUsersService>;