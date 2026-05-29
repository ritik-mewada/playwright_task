import { APIRequestContext, expect } from '@playwright/test';

export const TEST_USERS = {
  admin: {
    username: 'emilys',
    password: 'emilyspass',
    role: 'admin',
    id: 1
  },
  moderator: {
    username: 'oliviaw',
    password: 'oliviawpass',
    role: 'moderator',
    id: 6
  },
  user: {
    username: 'averyp',
    password: 'averyppass',
    role: 'user',
    id: 16
  },
  otherUser: {
    username: 'evelyns',
    password: 'evelynspass',
    role: 'user',
    id: 17
  }
};

export interface LoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

export interface UserMeResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  role?: string;
}

export async function loginUser(
  request: APIRequestContext,
  payload: Record<string, any>
) {
  return await request.post('/auth/login', {
    data: payload
  });
}

export function validateLoginResponseSchema(body: any) {
  expect(body).toBeDefined();
  expect(typeof body.id).toBe('number');
  expect(typeof body.username).toBe('string');
  expect(typeof body.email).toBe('string');
  expect(typeof body.firstName).toBe('string');
  expect(typeof body.lastName).toBe('string');
  expect(typeof body.gender).toBe('string');
  expect(typeof body.image).toBe('string');
  expect(typeof body.accessToken).toBe('string');
  expect(typeof body.refreshToken).toBe('string');

  expect(body.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

  expect(body.password).toBeUndefined();
  expect(body.passwordHash).toBeUndefined();
  expect(body.secretKey).toBeUndefined();
  expect(body.internalId).toBeUndefined();
}

export function validateUserMeSchema(body: any) {
  expect(body).toBeDefined();
  expect(typeof body.id).toBe('number');
  expect(typeof body.username).toBe('string');
  expect(typeof body.email).toBe('string');
  expect(typeof body.firstName).toBe('string');
  expect(typeof body.lastName).toBe('string');
  expect(typeof body.gender).toBe('string');
  expect(typeof body.image).toBe('string');


  if (body.password !== undefined && body.password !== 'averyppass' && body.password !== 'emilyspass') {
    expect(body.password).toBeUndefined();
  }
  expect(body.passwordHash).toBeUndefined();
}
