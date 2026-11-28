/**
 * @file loginPage.js
 * Page Object for OrangeHRM Login operations.
 */
const { expect } = require('@playwright/test');
const { BasePage } = require('./basePage');
const { ROUTES } = require('../constants/routes');
const { MESSAGES } = require('../constants/messages');

class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.forgotPasswordLink = page.getByText('Forgot your password?');
    this.invalidCredentialsAlert = page.getByText(MESSAGES.VALIDATION.INVALID_CREDENTIALS);
    this.resetPasswordButton = page.getByRole('button', { name: 'Reset Password' });
  }

  /**
   * Navigates to the Login page.
   */
  async open() {
    this.logger.info('Opening login page');
    await this.goto(ROUTES.LOGIN);
  }

  /**
   * Enters credentials and submits the login form.
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    this.logger.info(`Submitting login credentials for: "${username}"`);
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /**
   * Navigates to forgot password page.
   */
  async clickForgotPassword() {
    this.logger.info('Navigating to forgot password page');
    await this.forgotPasswordLink.click();
  }

  /**
   * Returns the required validation message locator for a given field name.
   * @param {string} fieldName
   */
  getRequiredFieldError(fieldName) {
    return this.group(fieldName).getByText(MESSAGES.VALIDATION.REQUIRED);
  }

  /**
   * Backward-compatible assertion helper.
   * @param {string} fieldName
   */
  async expectRequiredField(fieldName) {
    await expect(this.getRequiredFieldError(fieldName)).toBeVisible();
  }

  /**
   * Backward-compatible assertion helper.
   */
  async expectInvalidCredentials() {
    await expect(this.invalidCredentialsAlert).toBeVisible();
  }
}

module.exports = { LoginPage };
