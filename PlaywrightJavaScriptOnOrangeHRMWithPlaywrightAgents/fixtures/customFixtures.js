/**
 * @file customFixtures.js
 * Custom Playwright test fixtures providing pre-configured Page Objects and authenticated states.
 */
const { test: base, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/loginPage');
const { DashboardPage } = require('../pages/dashboardPage');
const { AdminPage } = require('../pages/adminPage');
const { AuthHelper } = require('../helpers/authHelper');
const { config } = require('../config/environmentConfig');

/**
 * Extended Playwright test instance with custom fixtures.
 */
const test = base.extend({
  // Page Object fixtures
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  adminPage: async ({ page }, use) => {
    await use(new AdminPage(page));
  },

  authHelper: async ({ page }, use) => {
    await use(new AuthHelper(page));
  },

  // Fixture providing a page pre-authenticated as Administrator at the Dashboard
  authenticatedPage: async ({ page, loginPage, dashboardPage }, use) => {
    await loginPage.open();
    await loginPage.login(config.credentials.admin.username, config.credentials.admin.password);
    await dashboardPage.expectLoaded();
    await use(page);
  },

  // Fixture providing a page pre-authenticated and already navigated to Admin System Users
  adminUserPage: async ({ authenticatedPage, adminPage }, use) => {
    await adminPage.open();
    await use(adminPage);
  },
});

module.exports = { test, expect };
