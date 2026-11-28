/**
 * @file adminPage.js
 * Page Object for OrangeHRM Admin (System Users) module.
 */
const { expect } = require('@playwright/test');
const { BasePage } = require('./basePage');
const { ROUTES } = require('../constants/routes');
const { MESSAGES } = require('../constants/messages');

class AdminPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.tableRows = page.locator('.oxd-table-body .oxd-table-row');
    this.tableBody = page.locator('.oxd-table-body');
    this.employeeHintInput = page.getByPlaceholder('Type for hints...');
    this.autocompleteOptions = page.locator('.oxd-autocomplete-option');
    this.noRecordsFoundText = page.getByText(MESSAGES.VALIDATION.NO_RECORDS_FOUND, { exact: true });
  }

  /**
   * Navigates to System Users page.
   */
  async open() {
    this.logger.info('Opening Admin System Users page');
    await this.goto(ROUTES.ADMIN_SYSTEM_USERS);
  }

  /**
   * Searches system users by provided filters.
   * @param {object} filters
   * @param {string} [filters.username]
   * @param {string} [filters.role]
   * @param {string} [filters.employee]
   * @param {string} [filters.status]
   */
  async search({ username, role, employee, status } = {}) {
    this.logger.info('Performing user search', { username, role, employee, status });
    if (username) {
      await this.page.locator('.oxd-form').getByRole('textbox').first().fill(username);
    }
    if (role) {
      await this.selectDropdown(0, role);
    }
    if (employee) {
      await this.employeeHintInput.fill(employee);
    }
    if (status) {
      await this.selectDropdown(1, status);
    }
    await this.searchButton.click();
  }

  /**
   * Resets search filters.
   */
  async resetSearch() {
    this.logger.info('Resetting search filters');
    await this.resetButton.click();
  }

  /**
   * Selects an option from a dropdown by index.
   * @param {number} index
   * @param {string} option
   */
  async selectDropdown(index, option) {
    this.logger.debug(`Selecting dropdown index ${index} option: ${option}`);
    await this.page.locator('.oxd-form .oxd-select-text').nth(index).click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  /**
   * Selects dropdown in Add User form by field group label.
   * @param {string} fieldName
   * @param {string} option
   */
  async selectAddDropdown(fieldName, option) {
    this.logger.debug(`Selecting Add dropdown for ${fieldName}: ${option}`);
    await this.group(fieldName).locator('.oxd-select-text').click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }

  /**
   * Selects an employee from the autocomplete dropdown with fallback handling.
   * Filters out transient 'Searching....' state to click the actual employee option.
   * @param {string} name
   */
  async selectEmployee(name) {
    this.logger.info(`Selecting employee autocomplete hint for: "${name}"`);
    await this.employeeHintInput.fill('');
    const query = name ? name.split(' ')[0] : 'a';
    await this.employeeHintInput.pressSequentially(query, { delay: 100 });

    const realOption = this.page
      .locator('.oxd-autocomplete-option')
      .filter({ hasNotText: 'Searching' })
      .first();

    try {
      await realOption.waitFor({ state: 'visible', timeout: 8000 });
      await realOption.click();
    } catch {
      this.logger.warn(`No autocomplete results for "${query}". Falling back to generic query 'a'.`);
      await this.employeeHintInput.fill('');
      await this.employeeHintInput.pressSequentially('a', { delay: 100 });
      await realOption.waitFor({ state: 'visible', timeout: 10000 });
      await realOption.click();
    }
  }

  /**
   * Navigates to Add User form.
   */
  async openAddUser() {
    this.logger.info('Opening Add User form');
    await this.addButton.click();
    await expect(this.page.getByRole('heading', { name: MESSAGES.HEADINGS.ADD_USER })).toBeVisible();
  }

  /**
   * Adds a new system user.
   * @param {object} userData
   */
  async addUser({ role, employee, status, username, password }) {
    this.logger.info(`Creating user: ${username} with role: ${role}`);
    await this.openAddUser();
    await this.selectAddDropdown('User Role', role);
    await this.selectEmployee(employee);
    await this.selectAddDropdown('Status', status);
    await this.group('Username').locator('input').fill(username);
    await this.group('Password').locator('input').first().fill(password);
    await this.group('Confirm Password').locator('input').fill(password);
    await this.saveButton.click();
    await expect(this.page.getByText(MESSAGES.SUCCESS.SUCCESSFULLY_SAVED).first()).toBeVisible({ timeout: 15000 });
  }

  /**
   * Locates a row in the user table matching a username.
   * @param {string} username
   */
  getUserRow(username) {
    return this.tableRows.filter({ hasText: username }).first();
  }

  /**
   * Backward-compatible assertion helper.
   * @param {string} username
   */
  async expectUserRow(username) {
    await expect(this.getUserRow(username)).toBeVisible({ timeout: 10000 });
  }

  /**
   * Backward-compatible assertion helper.
   */
  async expectNoRecords() {
    await expect(this.noRecordsFoundText.first()).toBeVisible({ timeout: 10000 });
  }

  /**
   * Clicks edit button for the first row matching username.
   * @param {string} username
   */
  async editFirstMatchingRow(username) {
    this.logger.info(`Editing user row for: ${username}`);
    const row = this.getUserRow(username);
    await row.locator('button').nth(1).click();
  }

  /**
   * Clicks delete button for the first row matching username.
   * @param {string} username
   */
  async deleteFirstMatchingRow(username) {
    this.logger.info(`Triggering delete for user row: ${username}`);
    const row = this.getUserRow(username);
    await row.locator('button').nth(0).click();
  }
}

module.exports = { AdminPage };
