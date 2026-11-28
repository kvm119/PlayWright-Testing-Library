/**
 * @file basePage.js
 * Base Page Object containing common browser interactions, navigation, and logging.
 */
const { expect } = require('@playwright/test');
const { logger } = require('../utils/logger');

class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.logger = logger.child(this.constructor.name);
  }

  /**
   * Navigates to a relative path or full URL.
   * @param {string} path
   */
  async goto(path) {
    this.logger.debug(`Navigating to: ${path}`);
    await this.page.goto(path);
  }

  /**
   * Waits for page URL to match pattern.
   * @param {string|RegExp} pattern
   * @param {number} [timeout]
   */
  async waitForUrl(pattern, timeout = 10000) {
    await this.page.waitForURL(pattern instanceof RegExp ? pattern : new RegExp(pattern), { timeout });
  }

  /**
   * Asserts URL contains a given string value (for backward compatibility).
   * @param {string} value
   */
  async expectUrlContains(value) {
    await expect(this.page).toHaveURL(new RegExp(value));
  }

  /**
   * Resolves an input group container by its label text.
   * @param {string} labelText
   */
  group(labelText) {
    return this.page.locator('.oxd-input-group').filter({ hasText: labelText });
  }

  /**
   * Captures a screenshot with timestamp.
   * @param {string} name
   */
  async takeScreenshot(name) {
    const filename = `reports/screenshots/${name}-${Date.now()}.png`;
    await this.page.screenshot({ path: filename, fullPage: true });
    this.logger.info(`Screenshot captured: ${filename}`);
    return filename;
  }
}

module.exports = { BasePage };
