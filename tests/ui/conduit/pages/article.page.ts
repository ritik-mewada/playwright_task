import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class ArticlePage extends BasePage {
  readonly title: Locator;
  readonly body: Locator;
  readonly tags: Locator;
  readonly editArticleButton: Locator;
  readonly deleteArticleButton: Locator;
  readonly favoriteButton: Locator;
  readonly commentInput: Locator;
  readonly postCommentButton: Locator;
  readonly commentsList: Locator;
  readonly followButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('.banner h1');
    this.body = page.locator('.article-content > div > div');
    this.tags = page.locator('.tag-list li');
    this.editArticleButton = page.locator('a:has-text("Edit Article")').first();
    this.deleteArticleButton = page.locator('button:has-text("Delete Article")').first();
    this.favoriteButton = page.locator('button:has-text("Favorite Article"), button:has-text("Favorite Post")').first();
    this.commentInput = page.locator('textarea[placeholder="Write a comment..."]');
    this.postCommentButton = page.locator('button:has-text("Post Comment")');
    this.commentsList = page.locator('.card');
    this.followButton = page.locator('app-follow-button button');
  }

  async getArticleTitle(): Promise<string> {
    return (await this.title.textContent()) ?? '';
  }

  async getArticleBody(): Promise<string> {
    return (await this.body.textContent()) ?? '';
  }

  async getTags(): Promise<string[]> {
    return await this.tags.allTextContents();
  }

  async editArticle() {
    await this.editArticleButton.click();
  }

  async deleteArticle() {
    await this.deleteArticleButton.click();
  }

  async favoriteArticle() {
    await this.favoriteButton.click();
  }

  async followAuthor() {
    const text = await this.followButton.textContent();
    if (text && text.includes('Follow ') && !text.includes('Unfollow ')) {
      await this.followButton.click();
    }
  }

  async unfollowAuthor() {
    const text = await this.followButton.textContent();
    if (text && text.includes('Unfollow ')) {
      await this.followButton.click();
    }
  }

  async postComment(commentText: string) {
    await this.commentInput.fill(commentText);
    await this.postCommentButton.click();
  }

  getCommentContainer(commentText: string): Locator {
    return this.commentsList.filter({ hasText: commentText });
  }

  async deleteComment(commentText: string) {
    const card = this.getCommentContainer(commentText);
    const trashIcon = card.locator('.ion-trash-a, .mod-options i');
    await trashIcon.click();
  }

  async getCommentsListText(): Promise<string[]> {
    const cards = await this.commentsList.all();
    const texts: string[] = [];
    for (const card of cards) {
      const body = card.locator('.card-block p');
      if (await body.count() > 0) {
        texts.push((await body.textContent()) ?? '');
      }
    }
    return texts;
  }
}
