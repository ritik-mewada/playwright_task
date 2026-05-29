import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface CartItem {
  name: string;
  desc: string;
  price: number;
  qty: number;
}

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator('.cart_item');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  getItemContainer(productName: string): Locator {
    return this.cartItems.filter({ hasText: productName });
  }

  async removeItem(productName: string) {
    const container = this.getItemContainer(productName);
    await container.locator('button:has-text("Remove")').click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async getCartItems(): Promise<CartItem[]> {
    const count = await this.cartItems.count();
    const items: CartItem[] = [];
    for (let i = 0; i < count; i++) {
      const container = this.cartItems.nth(i);
      const name = (await container.locator('.inventory_item_name').textContent()) ?? '';
      const desc = (await container.locator('.inventory_item_desc').textContent()) ?? '';
      const priceText = (await container.locator('.inventory_item_price').textContent()) ?? '$0';
      const qtyText = (await container.locator('.cart_quantity').textContent()) ?? '0';

      items.push({
        name,
        desc,
        price: parseFloat(priceText.replace('$', '')),
        qty: parseInt(qtyText, 10),
      });
    }
    return items;
  }
}
