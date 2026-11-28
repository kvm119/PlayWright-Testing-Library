/**
 * @file dashboardPage.js
 * Page Object for OrangeHRM Dashboard.
 */
const { expect } = require('@playwright/test');
const { BasePage } = require('./basePage');
const { MESSAGES } = require('../constants/messages');

class DashboardPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: MESSAGES.HEADINGS.DASHBOARD });
    this.profileMenu = page.locator('.oxd-userdropdown-tab');
    this.logoutMenuItem = page.getByRole('menuitem', { name: 'Logout' });
    this.adminMenuLink = page.getByRole('link', { name: 'Admin' });
  }

  /**
   * Asserts dashboard heading is visible.
   */
  async expectLoaded() {
    await expect(this.heading).toBeVisible({ timeout: 15000 });
  }

  /**
   * Navigates to Admin module from the side navigation.
   */
  async openAdmin() {
    this.logger.info('Navigating to Admin module from sidebar');
    await this.adminMenuLink.click();
  }

  /**
   * Logs out from user profile dropdown menu.
   */
  async logout() {
    this.logger.info('Logging out from user profile dropdown');
    await this.profileMenu.click();
    await this.logoutMenuItem.click();
  }
}

module.exports = { DashboardPage };
