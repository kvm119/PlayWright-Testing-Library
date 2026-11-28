/**
 * @file authHelper.js
 * Authentication helper functions to streamline login and session handling.
 */
const { ROUTES } = require('../constants/routes');
const { config } = require('../config/environmentConfig');
const { logger } = require('../utils/logger');

class AuthHelper {
  constructor(page) {
    this.page = page;
    this.logger = logger.child('AuthHelper');
  }

  /**
   * Performs standard administrator login.
   * @param {string} [username]
   * @param {string} [password]
   */
  async loginAsAdmin(
    username = config.credentials.admin.username,
    password = config.credentials.admin.password
  ) {
    this.logger.info(`Logging in with user: ${username}`);
    await this.page.goto(ROUTES.LOGIN);
    await this.page.getByPlaceholder('Username').fill(username);
    await this.page.getByPlaceholder('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
    await this.page.waitForURL(`**${ROUTES.DASHBOARD}**`, { timeout: 15000 }).catch(async () => {
      // In case of alternate landing path on demo site
      await this.page.waitForLoadState('domcontentloaded');
    });
  }

  /**
   * Logs out the current user session.
   */
  async logout() {
    this.logger.info('Logging out current session');
    await this.page.locator('.oxd-userdropdown-tab').click();
    await this.page.getByRole('menuitem', { name: 'Logout' }).click();
    await this.page.waitForURL(`**${ROUTES.LOGIN}**`, { timeout: 10000 });
  }
}

module.exports = { AuthHelper };
