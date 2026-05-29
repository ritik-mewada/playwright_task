import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { InventoryPage } from './pages/inventory.page';

test.describe('Authentication', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  test('should log in successfully with standard user', async ({ page }) => {
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory.html/);
    
    const inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.inventoryItems).toHaveCount(6);
  });

  test('should show error for locked out user', async () => {
    await loginPage.login('locked_out_user', 'secret_sauce');
    expect(await loginPage.getErrorMessage()).toContain('Sorry, this user has been locked out.');
  });

  test('should show error for invalid password', async () => {
    await loginPage.login('standard_user', 'wrong_password');
    expect(await loginPage.getErrorMessage()).toContain('Username and password do not match any user in this service');
  });

  test('should show validation errors for empty fields', async () => {
    await loginPage.login('', 'secret_sauce');
    expect(await loginPage.getErrorMessage()).toContain('Username is required');

    await loginPage.navigate();
    
    await loginPage.login('standard_user', '');
    expect(await loginPage.getErrorMessage()).toContain('Password is required');
  });

  test('should prevent accessing inventory after logout', async ({ page }) => {
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory.html/);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.logout();
    await expect(page).toHaveURL(/\/index.html|\/$/);

    await page.goBack();
    expect(await loginPage.getErrorMessage()).toContain("You can only access '/inventory.html' when you are logged in.");
  });

  test('should close the error banner when clicking dismiss button', async () => {
    await loginPage.login('standard_user', 'wrong_password');
    await expect(loginPage.errorMessage).toBeVisible();

    await loginPage.dismissErrorMessage();
    await expect(loginPage.errorMessage).toBeHidden();
  });

  test('should handle sql injection and xss payloads gracefully', async () => {
    const payloads = [
      { user: "' OR 1=1 --", pass: "' OR 1=1 --" },
      { user: "<script>alert(1)</script>", pass: "password" }
    ];

    for (const payload of payloads) {
      await loginPage.navigate();
      await loginPage.login(payload.user, payload.pass);
      expect(await loginPage.getErrorMessage()).toContain('Username and password do not match any user in this service');
    }
  });
});
