import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { InventoryPage } from './pages/inventory.page';
import { CartPage } from './pages/cart.page';
import { CheckoutPage } from './pages/checkout.page';

test.describe('Checkout', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    inventoryPage = new InventoryPage(page);
  });

  test('should complete purchase flow successfully', async ({ page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.addItemToCart('Sauce Labs Bike Light');

    await inventoryPage.goToCart();
    const cartPage = new CartPage(page);
    await cartPage.checkout();
    await expect(page).toHaveURL(/checkout-step-one.html/);

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillInformation('John', 'Doe', '12345');
    await expect(page).toHaveURL(/checkout-step-two.html/);

    const itemTotal = await checkoutPage.getItemTotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();

    expect(itemTotal).toBe(39.98);
    expect(tax).toBeGreaterThan(0);
    expect(total).toBe(Number((itemTotal + tax).toFixed(2)));

    await checkoutPage.finishCheckout();
    await expect(page).toHaveURL(/checkout-complete.html/);
    expect(await checkoutPage.getCompleteHeader()).toBe('Thank you for your order!');

    await checkoutPage.backHome();
    await expect(page).toHaveURL(/inventory.html/);
    expect(await inventoryPage.getCartBadgeCount()).toBeNull();
  });

  test('should show error messages when required fields are missing', async ({ page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();
    
    const cartPage = new CartPage(page);
    await cartPage.checkout();

    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.fillInformation('', '', '');
    expect(await checkoutPage.getErrorMessage()).toContain('Error: First Name is required');

    await page.reload();
    await checkoutPage.fillInformation('John', '', '');
    expect(await checkoutPage.getErrorMessage()).toContain('Error: Last Name is required');

    await page.reload();
    await checkoutPage.fillInformation('John', 'Doe', '');
    expect(await checkoutPage.getErrorMessage()).toContain('Error: Postal Code is required');
  });

  test('should return to cart page when clicking cancel at step one', async ({ page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();

    const cartPage = new CartPage(page);
    await cartPage.checkout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.cancelStepOne();
    await expect(page).toHaveURL(/cart.html/);
  });

  test('should return to catalog page when clicking cancel at step two', async ({ page }) => {
    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    await inventoryPage.goToCart();

    const cartPage = new CartPage(page);
    await cartPage.checkout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.fillInformation('John', 'Doe', '12345');
    await expect(page).toHaveURL(/checkout-step-two.html/);

    await checkoutPage.cancelStepTwo();
    await expect(page).toHaveURL(/inventory.html/);
  });
});
