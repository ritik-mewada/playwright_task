import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class InventoryPage extends BasePage {
  readonly inventoryItems: Locator;
  readonly sortDropdown: Locator;
  readonly productTitle: Locator;
  readonly productDesc: Locator;
  readonly productPrice: Locator;

  constructor(page: Page) {
    super(page);
    this.inventoryItems = page.locator('.inventory_item');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.productTitle = page.locator('.inventory_item_name');
    this.productDesc = page.locator('.inventory_item_desc');
    this.productPrice = page.locator('.inventory_item_price');
  }

  getItemContainer(productName: string): Locator {
    return this.inventoryItems.filter({ hasText: productName });
  }

  async addItemToCart(productName: string) {
    const container = this.getItemContainer(productName);
    const addBtn = container.locator('button:has-text("Add to cart")');
    await addBtn.click();
  }

  async removeItemFromCart(productName: string) {
    const container = this.getItemContainer(productName);
    const removeBtn = container.locator('button:has-text("Remove")');
    await removeBtn.click();
  }

  async getItemButtonText(productName: string): Promise<string> {
    const container = this.getItemContainer(productName);
    const btn = container.locator('.btn_inventory');
    return (await btn.textContent()) ?? '';
  }

  async getProductNames(): Promise<string[]> {
    return await this.productTitle.allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    const priceStrings = await this.productPrice.allTextContents();
    return priceStrings.map(price => parseFloat(price.replace('$', '')));
  }

  async selectSortOption(value: string) {
    await this.sortDropdown.selectOption(value);
  }

  async openProductDetails(productName: string) {
    const container = this.getItemContainer(productName);
    await container.locator('.inventory_item_name').click();
  }
}
