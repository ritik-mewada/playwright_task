import { test, expect } from '@playwright/test';
import { loginUser, validateLoginResponseSchema, TEST_USERS } from '../helpers/auth-helper';

test.describe('Auth - Login Flow', () => {
  test('should login successfully with valid credentials', async ({ request }) => {
    const response = await loginUser(request, {
      username: TEST_USERS.admin.username,
      password: TEST_USERS.admin.password
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.accessToken).toBeDefined();
    expect(body.refreshToken).toBeDefined();
    expect(body.id).toBe(TEST_USERS.admin.id);
    expect(body.username).toBe(TEST_USERS.admin.username);
  });

  test('should validate response schema and prevent password leakage', async ({ request }) => {
    const response = await loginUser(request, {
      username: TEST_USERS.admin.username,
      password: TEST_USERS.admin.password
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    validateLoginResponseSchema(body);
  });

  test('should reject invalid password', async ({ request }) => {
    const response = await loginUser(request, {
      username: TEST_USERS.admin.username,
      password: 'wrongpassword'
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toContain('Invalid credentials');
  });

  test('should reject invalid username', async ({ request }) => {
    const response = await loginUser(request, {
      username: 'wronguser',
      password: TEST_USERS.admin.password
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toContain('Invalid credentials');
  });

  test('should reject double invalid credentials', async ({ request }) => {
    const response = await loginUser(request, {
      username: 'wronguser',
      password: 'wrongpassword'
    });
    expect(response.status()).toBe(400);
  });

  test('should reject empty username', async ({ request }) => {
    const response = await loginUser(request, {
      username: '',
      password: TEST_USERS.admin.password
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toContain('required');
  });

  test('should reject empty password', async ({ request }) => {
    const response = await loginUser(request, {
      username: TEST_USERS.admin.username,
      password: ''
    });
    expect(response.status()).toBe(400);
  });

  test('should reject empty fields', async ({ request }) => {
    const response = await loginUser(request, {
      username: '',
      password: ''
    });
    expect(response.status()).toBe(400);
  });

  test('should reject null credentials', async ({ request }) => {
    const response = await loginUser(request, {
      username: null,
      password: null
    });
    expect(response.status()).toBe(400);
  });

  test('should reject invalid credential data types', async ({ request }) => {
    const response = await loginUser(request, {
      username: 123,
      password: true
    });
    expect(response.status()).toBe(400);
  });

  test('should ignore unauthorized extra fields and keep default user role', async ({ request }) => {
    const response = await loginUser(request, {
      username: TEST_USERS.user.username,
      password: TEST_USERS.user.password,
      role: 'admin',
      isAdmin: true
    });

    expect(response.status()).toBe(200);
    const body = await response.json();

    if (body.role !== undefined) {
      expect(body.role).toBe('user');
    }

    const meResponse = await request.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${body.accessToken}`
      }
    });
    expect(meResponse.status()).toBe(200);
    const meBody = await meResponse.json();
    expect(meBody.role).toBe('user');
  });
});
