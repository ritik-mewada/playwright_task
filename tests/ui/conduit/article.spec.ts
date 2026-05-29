import { test, expect } from '@playwright/test';
import { AuthPage } from './pages/auth.page';
import { HomePage } from './pages/home.page';
import { EditorPage } from './pages/editor.page';
import { ArticlePage } from './pages/article.page';

test.describe('Conduit - Articles & Social Features', () => {
  let authPage: AuthPage;

  test.beforeEach(async ({ page }) => {
    authPage = new AuthPage(page);
    await page.goto('/');

    await authPage.goToSignUp();
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const username = `john_${randomId}`;
    const email = `john_${randomId}@test.com`;
    const password = 'Password@123';
    await authPage.register(username, email, password);

    await expect(page).toHaveURL(/\/$/);
    await expect(authPage.profileLink).toBeVisible();
  });

  test('should create and display a new article', async ({ page }) => {
    await authPage.goToNewArticle();

    const editorPage = new EditorPage(page);
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const title = `Article Title ${randomId}`;
    const desc = 'Short description';
    const body = 'This is the body of the article written in markdown.';
    const tags = ['javascript', 'testing'];

    await editorPage.publishArticle(title, desc, body, tags);

    const articlePage = new ArticlePage(page);
    await expect(articlePage.title).toHaveText(title);
    await expect(articlePage.body).toHaveText(body);
    await expect(articlePage.tags).toHaveText(tags);
  });

  test('should edit an existing article', async ({ page }) => {
    await authPage.goToNewArticle();

    const editorPage = new EditorPage(page);
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const title = `Original Title ${randomId}`;
    await editorPage.publishArticle(title, 'desc', 'body');

    const articlePage = new ArticlePage(page);
    await expect(articlePage.title).toHaveText(title);
    await articlePage.editArticle();

    const updatedTitle = `Updated Title ${randomId}`;
    const updatedBody = 'Updated body content';
    await editorPage.publishArticle(updatedTitle, 'desc', updatedBody);

    await expect(articlePage.title).toHaveText(updatedTitle);
    await expect(articlePage.body).toHaveText(updatedBody);
  });

  test('should delete an article and redirect to home', async ({ page }) => {
    await authPage.goToNewArticle();

    const editorPage = new EditorPage(page);
    const title = `Delete Me ${Date.now()}`;
    await editorPage.publishArticle(title, 'desc', 'body');

    const articlePage = new ArticlePage(page);
    await expect(articlePage.title).toHaveText(title);
    await articlePage.deleteArticle();

    await expect(page).toHaveURL(/\/$/);
  });

  test('should add and remove comments on an article', async ({ page }) => {
    await authPage.goToNewArticle();

    const editorPage = new EditorPage(page);
    const title = `Comments Article ${Date.now()}`;
    await editorPage.publishArticle(title, 'desc', 'body');

    const articlePage = new ArticlePage(page);
    await expect(articlePage.title).toHaveText(title);

    const commentText = 'This is an automated comment!';
    await articlePage.postComment(commentText);

    const commentCard = articlePage.getCommentContainer(commentText);
    await expect(commentCard).toBeVisible();
    await expect(commentCard.locator('.card-block p')).toHaveText(commentText);

    await articlePage.deleteComment(commentText);
    await expect(commentCard).toBeHidden();
  });

  test('should favorite another user\'s article', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goToHome();

    await homePage.selectFeedTab('Global Feed');

    const firstArticle = homePage.articles.first();
    await expect(firstArticle).toBeVisible();

    const titleElement = firstArticle.locator('h1, h2, .preview-link h1, .preview-link h2').first();
    const articleTitle = await titleElement.textContent();
    expect(articleTitle).not.toBeNull();

    const favButton = firstArticle.locator('button.btn-sm');
    const initialText = (await favButton.textContent())?.trim() ?? '0';
    const initialCount = parseInt(initialText.replace(/[^\d]/g, ''), 10) || 0;

    await homePage.favoriteArticle(articleTitle!.trim());

    const expectedCount = initialCount + 1;
    await expect(favButton).toContainText(expectedCount.toString());
  });
});
