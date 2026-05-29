import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class HomePage extends BasePage {
  readonly articles: Locator;
  readonly tags: Locator;
  readonly feedToggle: Locator;

  constructor(page: Page) {
    super(page);
    this.articles = page.locator('.article-preview');
    this.tags = page.locator('.sidebar .tag-pill');
    this.feedToggle = page.locator('.feed-toggle');
  }

  async selectFeedTab(tabName: 'Your Feed' | 'Global Feed' | string) {
    const tab = this.feedToggle.locator('a.nav-link', { hasText: tabName });
    await tab.click();
  }

  getArticleContainer(title: string): Locator {
    return this.articles.filter({ hasText: title });
  }

  async openArticle(title: string) {
    const container = this.getArticleContainer(title);
    await container.locator('h1, h2, a.preview-link').first().click();
  }

  async favoriteArticle(title: string) {
    const container = this.getArticleContainer(title);
    const favButton = container.locator('button.btn-sm');
    await favButton.click();
  }

  async selectTag(tagName: string) {
    const tagPill = this.tags.locator(`text=${tagName}`).first();
    await tagPill.click();
  }

  async getArticleTitles(): Promise<string[]> {
    return await this.articles.locator('h1, h2, .preview-link h1, .preview-link h2').allTextContents();
  }
}
