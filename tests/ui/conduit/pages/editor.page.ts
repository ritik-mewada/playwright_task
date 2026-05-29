import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class EditorPage extends BasePage {
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly bodyInput: Locator;
  readonly tagsInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.titleInput = page.locator('input[placeholder="Article Title"]');
    this.descriptionInput = page.locator('input[placeholder="What\'s this article about?"]');
    this.bodyInput = page.locator('textarea[placeholder="Write your article (in markdown)"]');
    this.tagsInput = page.locator('input[placeholder="Enter tags"]');
    this.submitButton = page.locator('button:has-text("Publish Article")');
  }

  async publishArticle(title: string, description: string, body: string, tags?: string[]) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.bodyInput.fill(body);
    
    if (tags && tags.length > 0) {
      for (const tag of tags) {
        await this.tagsInput.fill(tag);
        await this.tagsInput.press('Enter');
      }
    }
    
    await this.submitButton.click();
  }
}
