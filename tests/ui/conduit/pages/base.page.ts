import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly brandLogo: Locator;
  readonly homeLink: Locator;
  readonly signInLink: Locator;
  readonly signUpLink: Locator;
  readonly newArticleLink: Locator;
  readonly settingsLink: Locator;
  readonly profileLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.brandLogo = page.locator('.navbar-brand');
    this.homeLink = page.locator('a.nav-link:has-text("Home")');
    this.signInLink = page.locator('a.nav-link:has-text("Sign in")');
    this.signUpLink = page.locator('a.nav-link:has-text("Sign up")');
    this.newArticleLink = page.locator('a.nav-link:has-text("New Article")');
    this.settingsLink = page.locator('a.nav-link:has-text("Settings")');
    this.profileLink = page.locator('.navbar a.nav-link[href^="/profile/"]');
  }

  async goToHome() {
    await this.homeLink.click();
  }

  async goToSignIn() {
    await this.signInLink.click();
  }

  async goToSignUp() {
    await this.signUpLink.click();
  }

  async goToNewArticle() {
    await this.newArticleLink.click();
  }

  async goToSettings() {
    await this.settingsLink.click();
  }

  async goToProfile() {
    await this.profileLink.click();
  }
}
