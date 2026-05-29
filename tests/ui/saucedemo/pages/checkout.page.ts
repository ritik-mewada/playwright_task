import { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CheckoutPage extends BasePage {
  // Step 1: Your Information Locators
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButtonStepOne: Locator;
  readonly errorMessage: Locator;

  // Step 2: Overview Locators
  readonly cancelButtonStepTwo: Locator;
  readonly finishButton: Locator;
  readonly paymentInfoLabel: Locator;
  readonly shippingInfoLabel: Locator;
  readonly itemTotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly overviewItems: Locator;

  // Checkout Complete Locators
  readonly completeHeader: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Step 1
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButtonStepOne = page.locator('[data-test="cancel"]');
    this.errorMessage = page.locator('[data-test="error"]');

    // Step 2
    this.cancelButtonStepTwo = page.locator('[data-test="cancel"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.paymentInfoLabel = page.locator('[data-test="payment-info-value"]');
    this.shippingInfoLabel = page.locator('[data-test="shipping-info-value"]');
    this.itemTotalLabel = page.locator('.summary_subtotal_label');
    this.taxLabel = page.locator('.summary_tax_label');
    this.totalLabel = page.locator('.summary_total_label');
    this.overviewItems = page.locator('.cart_item');

    // Complete
    this.completeHeader = page.locator('.complete-header');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  // Step 1 Actions
  async fillInformation(firstName?: string | null, lastName?: string | null, zipCode?: string | null) {
    if (firstName !== undefined) {
      await this.firstNameInput.fill(firstName ?? '');
    }
    if (lastName !== undefined) {
      await this.lastNameInput.fill(lastName ?? '');
    }
    if (zipCode !== undefined) {
      await this.postalCodeInput.fill(zipCode ?? '');
    }
    await this.continueButton.click();
  }

  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) ?? '';
  }

  async cancelStepOne() {
    await this.cancelButtonStepOne.click();
  }

  // Step 2 Actions
  async finishCheckout() {
    await this.finishButton.click();
  }

  async cancelStepTwo() {
    await this.cancelButtonStepTwo.click();
  }

  async getItemTotal(): Promise<number> {
    const text = (await this.itemTotalLabel.textContent()) ?? '0';
    return parseFloat(text.replace(/[^\d.]/g, ''));
  }

  async getTax(): Promise<number> {
    const text = (await this.taxLabel.textContent()) ?? '0';
    return parseFloat(text.replace(/[^\d.]/g, ''));
  }

  async getTotal(): Promise<number> {
    const text = (await this.totalLabel.textContent()) ?? '0';
    return parseFloat(text.replace(/[^\d.]/g, ''));
  }

  // Complete Actions
  async getCompleteHeader(): Promise<string> {
    return (await this.completeHeader.textContent()) ?? '';
  }

  async backHome() {
    await this.backHomeButton.click();
  }
}
