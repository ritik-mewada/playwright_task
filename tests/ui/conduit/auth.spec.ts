import { test, expect } from '@playwright/test';
import { AuthPage } from './pages/auth.page';
import { SettingsPage } from './pages/settings.page';

test.describe('Conduit - User Authentication', () => {
  let authPage: AuthPage;

  test.beforeEach(async ({ page }) => {
    authPage = new AuthPage(page);
    await page.goto('/');
  });

  test('should register a new user successfully', async ({ page }) => {
    await authPage.goToSignUp();
    await expect(page).toHaveURL(/register/);

    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const username = `john_${randomId}`;
    const email = `john_${randomId}@test.com`;
    const password = 'Password@123';

    await authPage.register(username, email, password);

    await expect(page).toHaveURL(/\/$/);
    await expect(authPage.profileLink).toBeVisible();
    await expect(authPage.profileLink).toHaveText(username);
  });

  test('should login successfully with existing credentials', async ({ page }) => {
    await authPage.goToSignUp();
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const username = `john_${randomId}`;
    const email = `john_${randomId}@test.com`;
    const password = 'Password@123';
    await authPage.register(username, email, password);

    const settingsPage = new SettingsPage(page);
    await settingsPage.goToSettings();
    await settingsPage.logout();

    await authPage.goToSignIn();
    await expect(page).toHaveURL(/login/);
    await authPage.login(email, password);

    await expect(page).toHaveURL(/\/$/);
    await expect(authPage.profileLink).toBeVisible();
    await expect(authPage.profileLink).toHaveText(username);
  });

  test('should logout successfully', async ({ page }) => {
    await authPage.goToSignUp();
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const username = `john_${randomId}`;
    const email = `john_${randomId}@test.com`;
    const password = 'Password@123';
    await authPage.register(username, email, password);

    const settingsPage = new SettingsPage(page);
    await settingsPage.goToSettings();
    await expect(page).toHaveURL(/settings/);

    await settingsPage.logout();
    await expect(page).toHaveURL(/\/$/);

    await expect(authPage.signInLink).toBeVisible();
    await expect(authPage.signUpLink).toBeVisible();
    await expect(authPage.profileLink).toBeHidden();
  });
});
