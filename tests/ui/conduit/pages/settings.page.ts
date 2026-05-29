import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class SettingsPage extends BasePage {
  readonly imageInput: Locator;
  readonly usernameInput: Locator;
  readonly bioInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.imageInput = page.locator('input[placeholder="URL of profile picture"]');
    this.usernameInput = page.locator('input[placeholder="Username"]');
    this.bioInput = page.locator('textarea[placeholder="Short bio about you"]');
    this.emailInput = page.locator('input[placeholder="Email"]');
    this.passwordInput = page.locator('input[placeholder="New Password"]');
    this.submitButton = page.locator('button:has-text("Update Settings")');
    this.logoutButton = page.locator('button:has-text("logout")');
  }

  async logout() {
    await this.logoutButton.click();
  }

  async updateBio(bioText: string) {
    await this.bioInput.fill(bioText);
    await this.submitButton.click();
  }

  async updateProfile(updates: { image?: string; username?: string; bio?: string; email?: string; password?: string }) {
    if (updates.image !== undefined) await this.imageInput.fill(updates.image);
    if (updates.username !== undefined) await this.usernameInput.fill(updates.username);
    if (updates.bio !== undefined) await this.bioInput.fill(updates.bio);
    if (updates.email !== undefined) await this.emailInput.fill(updates.email);
    if (updates.password !== undefined) await this.passwordInput.fill(updates.password);
    await this.submitButton.click();
  }
}
