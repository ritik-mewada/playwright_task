import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { InventoryPage } from './pages/inventory.page';
import { ProductDetailsPage } from './pages/product-details.page';

test.describe('Product Catalog', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    inventoryPage = new InventoryPage(page);
  });

  test('should display all items in default layout with descriptions and prices', async () => {
    const itemCount = await inventoryPage.inventoryItems.count();
    expect(itemCount).toBe(6);

    for (let i = 0; i < itemCount; i++) {
      const container = inventoryPage.inventoryItems.nth(i);
      const title = await container.locator('.inventory_item_name').textContent();
      const desc = await container.locator('.inventory_item_desc').textContent();
      const priceText = await container.locator('.inventory_item_price').textContent();
      const img = container.locator('.inventory_item_img img');
      const btnText = await container.locator('.btn_inventory').textContent();

      expect(title?.trim()).not.toBe('');
      expect(desc?.trim()).not.toBe('');
      expect(priceText?.trim()).not.toBe('');
      expect(btnText?.trim()).toBe('Add to cart');
      
      const imgSrc = await img.getAttribute('src');
      expect(imgSrc).not.toBeNull();
      expect(imgSrc).not.toBe('');
    }
  });

  test('should navigate to product details and return back to catalog', async ({ page }) => {
    const catalogItem = inventoryPage.inventoryItems.first();
    const catalogName = (await catalogItem.locator('.inventory_item_name').textContent())?.trim() ?? '';
    const catalogDesc = (await catalogItem.locator('.inventory_item_desc').textContent())?.trim() ?? '';
    const catalogPriceText = (await catalogItem.locator('.inventory_item_price').textContent())?.trim() ?? '';
    const catalogPrice = parseFloat(catalogPriceText.replace('$', ''));

    await inventoryPage.openProductDetails(catalogName);
    await expect(page).toHaveURL(/inventory-item.html/);

    const detailsPage = new ProductDetailsPage(page);
    expect(await detailsPage.getProductName()).toBe(catalogName);
    expect(await detailsPage.getProductDesc()).toBe(catalogDesc);
    expect(await detailsPage.getProductPrice()).toBe(catalogPrice);

    await detailsPage.backToProducts();
    await expect(page).toHaveURL(/inventory.html/);
  });

  test('should sort products alphabetically by name', async () => {
    let names = await inventoryPage.getProductNames();
    expect(names).toEqual([...names].sort());

    await inventoryPage.selectSortOption('za');
    names = await inventoryPage.getProductNames();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('should sort products numerically by price', async () => {
    await inventoryPage.selectSortOption('lohi');
    let prices = await inventoryPage.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    await inventoryPage.selectSortOption('hilo');
    prices = await inventoryPage.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });
});
