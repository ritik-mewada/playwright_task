import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly sidebarButton: Locator;
  readonly sidebarMenu: Locator;
  readonly allItemsLink: Locator;
  readonly aboutLink: Locator;
  readonly logoutLink: Locator;
  readonly resetLink: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebarButton = page.locator('#react-burger-menu-btn');
    this.sidebarMenu = page.locator('.bm-menu-wrap');
    this.allItemsLink = page.locator('#inventory_sidebar_link');
    this.aboutLink = page.locator('#about_sidebar_link');
    this.logoutLink = page.locator('#logout_sidebar_link');
    this.resetLink = page.locator('#reset_sidebar_link');
    this.cartLink = page.locator('.shopping_cart_link');
    this.cartBadge = page.locator('.shopping_cart_badge');
  }

  async openSidebar() {
    await this.sidebarButton.click();
    await this.sidebarMenu.waitFor({ state: 'visible' });
  }

  async logout() {
    await this.openSidebar();
    await this.logoutLink.click();
  }

  async resetAppState() {
    await this.openSidebar();
    await this.resetLink.click();
    const closeBtn = this.page.locator('#react-burger-cross-btn');
    await closeBtn.click();
    await this.sidebarMenu.waitFor({ state: 'hidden' });
  }

  async goToCart() {
    await this.cartLink.click();
  }

  async getCartBadgeCount(): Promise<number | null> {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return null;
    const text = await this.cartBadge.textContent();
    return text ? parseInt(text, 10) : null;
  }
}
