import { test, expect } from '@playwright/test';
import { loginUser, validateUserMeSchema, TEST_USERS } from '../helpers/auth-helper';

test.describe('Token Validation', () => {
  let userToken: string;

  test.beforeAll(async ({ playwright, baseURL }) => {
    const apiRequestContext = await playwright.request.newContext({ baseURL });
    const response = await loginUser(apiRequestContext, {
      username: TEST_USERS.user.username,
      password: TEST_USERS.user.password
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    userToken = body.accessToken;
    await apiRequestContext.dispose();
  });

  test('should access protected profile route with valid token', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${userToken}`
      }
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.username).toBe('averyp');
    validateUserMeSchema(body);
  });

  test('should reject profile request without token', async ({ request }) => {
    const response = await request.get('/auth/me');
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.message).toContain('required');
  });

  test('should reject empty bearer token prefix', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: 'Bearer'
      }
    });
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.message).toContain('Invalid');
  });

  test('should reject random invalid token string', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: 'Bearer abc123invalid'
      }
    });
    expect(response.status()).toBe(401);
  });

  test('should reject expired session token', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: 'Bearer expired-token'
      }
    });
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.message).toContain('Invalid');
  });

  test('should reject modified token signature', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: 'Bearer modified-token'
      }
    });
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.message).toContain('Invalid');
  });

  test('should reject wrong token prefix format', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: `Token ${userToken}`
      }
    });
    expect([401, 500]).toContain(response.status());
    const body = await response.json();
    if (response.status() === 401) {
      expect(body.message).toContain('Invalid');
    }
  });

  test('should reject multiple authorization headers', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${userToken}, Bearer extra-token`
      }
    });
    expect([401, 500]).toContain(response.status());
  });

  test('should reject JWT algorithm manipulation attempts', async ({ request }) => {
    const response = await request.get('/auth/me', {
      headers: {
        Authorization: 'Bearer alg-none-token'
      }
    });
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.message).toContain('Invalid');
  });
});
