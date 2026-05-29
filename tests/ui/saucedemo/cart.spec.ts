import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { InventoryPage } from './pages/inventory.page';
import { ProductDetailsPage } from './pages/product-details.page';
import { CartPage } from './pages/cart.page';

test.describe('Shopping Cart', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    inventoryPage = new InventoryPage(page);
  });

  test('should update badge and buttons when adding/removing items from catalog page', async () => {
    expect(await inventoryPage.getCartBadgeCount()).toBeNull();

    const firstItem = 'Sauce Labs Backpack';
    await inventoryPage.addItemToCart(firstItem);
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);
    expect(await inventoryPage.getItemButtonText(firstItem)).toBe('Remove');

    const secondItem = 'Sauce Labs Bike Light';
    await inventoryPage.addItemToCart(secondItem);
    expect(await inventoryPage.getCartBadgeCount()).toBe(2);
    expect(await inventoryPage.getItemButtonText(secondItem)).toBe('Remove');

    await inventoryPage.removeItemFromCart(firstItem);
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);
    expect(await inventoryPage.getItemButtonText(firstItem)).toBe('Add to cart');
  });

  test('should update badge and buttons when adding/removing items from details page', async ({ page }) => {
    const product = 'Sauce Labs Bolt T-Shirt';
    await inventoryPage.openProductDetails(product);

    const detailsPage = new ProductDetailsPage(page);
    expect(await detailsPage.getCartBadgeCount()).toBeNull();

    await detailsPage.addToCart();
    expect(await detailsPage.getCartBadgeCount()).toBe(1);
    await expect(detailsPage.removeButton).toBeVisible();

    await detailsPage.removeFromCart();
    expect(await detailsPage.getCartBadgeCount()).toBeNull();
    await expect(detailsPage.addToCartButton).toBeVisible();
  });

  test('should list correct items in cart page and allow removals', async ({ page }) => {
    const item1 = 'Sauce Labs Fleece Jacket';
    const item2 = 'Sauce Labs Onesie';

    await inventoryPage.addItemToCart(item1);
    await inventoryPage.addItemToCart(item2);

    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/cart.html/);

    const cartPage = new CartPage(page);
    const cartItems = await cartPage.getCartItems();
    expect(cartItems).toHaveLength(2);

    expect(cartItems[0].name).toBe(item1);
    expect(cartItems[1].name).toBe(item2);
    expect(cartItems[0].qty).toBe(1);
    expect(cartItems[1].qty).toBe(1);

    await cartPage.removeItem(item1);
    const updatedItems = await cartPage.getCartItems();
    expect(updatedItems).toHaveLength(1);
    expect(updatedItems[0].name).toBe(item2);
    expect(await cartPage.getCartBadgeCount()).toBe(1);

    await cartPage.continueShopping();
    await expect(page).toHaveURL(/inventory.html/);
  });

  test('should reset cart badge and buttons when resetting app state', async () => {
    const item = 'Sauce Labs Backpack';
    await inventoryPage.addItemToCart(item);
    expect(await inventoryPage.getCartBadgeCount()).toBe(1);

    await inventoryPage.resetAppState();

    await inventoryPage.page.reload();

    expect(await inventoryPage.getCartBadgeCount()).toBeNull();
    expect(await inventoryPage.getItemButtonText(item)).toBe('Add to cart');
  });
});
