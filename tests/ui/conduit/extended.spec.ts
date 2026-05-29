import { test, expect } from '@playwright/test';
import { AuthPage } from './pages/auth.page';
import { HomePage } from './pages/home.page';
import { EditorPage } from './pages/editor.page';
import { ArticlePage } from './pages/article.page';
import { SettingsPage } from './pages/settings.page';

test.describe('Conduit - Extended Features', () => {
  let authPage: AuthPage;

  test.beforeEach(async ({ page }) => {
    authPage = new AuthPage(page);
    await page.goto('/');
  });

  test('should display UI error messages for invalid login inputs', async ({ page }) => {
    await authPage.goToSignIn();
    await authPage.login('invalid_email@test.com', 'wrongpassword');

    await expect(authPage.errorMessages.first()).toBeVisible();
    await expect(authPage.errorMessages.first()).toContainText('credentials invalid');
  });

  test('should display UI error messages for incomplete article publications', async ({ page }) => {
    await authPage.goToSignUp();
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const username = `john_${randomId}`;
    await authPage.register(username, `${username}@test.com`, 'Password@123');
    await expect(authPage.profileLink).toBeVisible();

    await authPage.goToNewArticle();
    const editorPage = new EditorPage(page);
    await editorPage.submitButton.click();

    const errors = page.locator('.error-messages li');
    await expect(errors.first()).toContainText("title can't be blank");
  });

  test('should update profile image, username, and bio in settings', async ({ page }) => {
    await authPage.goToSignUp();
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const username = `john_${randomId}`;
    await authPage.register(username, `${username}@test.com`, 'Password@123');
    await expect(authPage.profileLink).toBeVisible();

    const settingsPage = new SettingsPage(page);
    await settingsPage.goToSettings();

    const newUsername = `updated_${randomId}`;
    const newBio = `This is my updated bio from automation test ${randomId}`;
    const newImage = 'https://demo.realworld.show/assets/default-avatar.svg';

    await settingsPage.updateProfile({
      image: newImage,
      username: newUsername,
      bio: newBio
    });

    await expect(page).toHaveURL(new RegExp(`/profile/${newUsername}`));
    await expect(authPage.profileLink).toHaveText(newUsername);

    const profileBio = page.locator('.user-info p');
    await expect(profileBio).toHaveText(newBio);
  });

  test('should filter homepage feeds by clicking popular tags', async ({ page }) => {
    const homePage = new HomePage(page);

    const tagPill = page.locator('.sidebar .tag-pill').first();
    await expect(tagPill).toBeVisible();
    const tagName = (await tagPill.textContent())?.trim() ?? 'javascript';

    await homePage.selectTag(tagName);

    const activeTab = page.locator('.feed-toggle a.nav-link', { hasText: tagName });
    await expect(activeTab).toHaveClass(/active/);
  });

  test('should display followed authors articles in personal feed and remove on unfollow', async ({ page }) => {
    const randomId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const targetAuthor = 'johndoe';
    const articleTitle = 'How to Learn JavaScript Efficiently';

    const username = `john_${randomId}`;
    await authPage.goToSignUp();
    await authPage.register(username, `${username}@test.com`, 'Password@123');
    await expect(authPage.profileLink).toBeVisible();

    await page.goto(`/profile/${targetAuthor}`);
    const followBtn = page.locator('.col-xs-12 button.action-btn, button:has-text("Follow"), button:has-text("Unfollow")').first();
    await expect(followBtn).toBeVisible();
    await expect(followBtn).toContainText(`Follow ${targetAuthor}`);
    await followBtn.click();
    await expect(followBtn).toContainText(`Unfollow ${targetAuthor}`);


    const homePage = new HomePage(page);
    await homePage.goToHome();
    await homePage.selectFeedTab('Your Feed');
    await expect(page.locator('.article-preview', { hasText: articleTitle })).toBeVisible();


    await page.goto(`/profile/${targetAuthor}`);
    await expect(followBtn).toContainText(`Unfollow ${targetAuthor}`);
    await followBtn.click();
    await expect(followBtn).toContainText(`Follow ${targetAuthor}`);

    await homePage.goToHome();
    await homePage.selectFeedTab('Your Feed');
    await expect(page.locator('.article-preview', { hasText: articleTitle })).toBeHidden();
  });
});
