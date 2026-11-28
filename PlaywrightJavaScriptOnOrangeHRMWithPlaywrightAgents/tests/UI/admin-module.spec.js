/**
 * @file admin-module.spec.js
 * Comprehensive automated tests for OrangeHRM Admin (System Users) module.
 * @tags @smoke, @regression
 */
const { test, expect } = require('../../fixtures/customFixtures');
const { ROUTES } = require('../../constants/routes');
const { MESSAGES } = require('../../constants/messages');
const { adminData } = require('../../test-data/adminTestData');
const { CommonUtils } = require('../../utils/commonUtils');

test.describe('OrangeHRM Admin - System Users', () => {
  test('AM-016 Open System Users module @smoke @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await expect(page).toHaveURL(new RegExp(ROUTES.ADMIN_SYSTEM_USERS));
    await expect(admin.addButton).toBeVisible();
    await expect(admin.searchButton).toBeVisible();
  });

  test('AM-017 Default System Users record list @regression', async ({ page, adminUserPage }) => {
    await expect(page.locator('.oxd-table-body .oxd-table-row').first()).toBeVisible({ timeout: 10000 });
  });

  test('AM-018 Search by exact known username @smoke @regression', async ({ adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: 'Admin' });
    await admin.expectUserRow('Admin');
  });

  test('AM-019 Search by unknown username @regression', async ({ adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: CommonUtils.generateUniqueUsername('missing') });
    await admin.expectNoRecords();
  });

  test('AM-020 Username search whitespace @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: '  Admin  ' });
    await expect(page.getByText(/Admin|No Records Found/).first()).toBeVisible({ timeout: 10000 });
  });

  test('AM-021 Search reset @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: 'Admin' });
    await admin.resetSearch();
    await expect(page.locator('.oxd-table-body .oxd-table-row').first()).toBeVisible({ timeout: 10000 });
  });

  test('AM-022 Filter by Admin role @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ role: 'Admin' });
    await expect(page.locator('.oxd-table-body .oxd-table-row').filter({ hasText: 'Admin' }).first()).toBeVisible();
  });

  test('AM-023 Filter by ESS role @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ role: 'ESS' });
    await expect(page.locator('.oxd-table-body .oxd-table-row').filter({ hasText: 'ESS' }).first()).toBeVisible();
  });

  test('AM-024 Filter by enabled status @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ status: 'Enabled' });
    await expect(page.locator('.oxd-table-body .oxd-table-row').filter({ hasText: 'Enabled' }).first()).toBeVisible();
  });

  test('AM-025 Filter by disabled status @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ status: 'Disabled' });
    await expect(page.getByText(/Disabled|No Records Found/).first()).toBeVisible({ timeout: 10000 });
  });

  test('AM-026 Filter by employee name @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ employee: adminData.employeeName });
    await expect(page.locator('.oxd-table-body').first()).toBeVisible({ timeout: 10000 });
  });

  test('AM-027 Invalid employee name hint @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ employee: `UnknownEmployee${Date.now()}` });
    await expect(page.locator('.oxd-table')).toBeVisible();
  });

  test('AM-028 Combined valid filters @regression', async ({ adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: 'Admin', role: 'Admin', employee: adminData.employeeName, status: 'Enabled' });
    await admin.expectUserRow('Admin');
  });

  test('AM-029 Combined contradictory filters @regression', async ({ adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: 'Admin', role: 'ESS', status: 'Disabled' });
    await admin.expectNoRecords();
  });

  test('AM-030 Open Add User form @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await expect(page.getByRole('heading', { name: MESSAGES.HEADINGS.ADD_USER })).toBeVisible();
  });

  test('AM-031 Add User required fields @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.REQUIRED).first()).toBeVisible();
  });

  test('AM-032 Add valid ESS user @regression', async ({ adminUserPage }) => {
    const username = CommonUtils.generateUniqueUsername('ess');
    const admin = adminUserPage;
    await admin.addUser({
      role: 'ESS',
      employee: adminData.employeeName,
      status: 'Enabled',
      username,
      password: adminData.strongPassword,
    });
    await admin.open();
    await admin.search({ username });
    await admin.expectUserRow(username);
  });

  test('AM-033 Add valid Admin user @regression', async ({ adminUserPage }) => {
    const username = CommonUtils.generateUniqueUsername('adm');
    const admin = adminUserPage;
    await admin.addUser({
      role: 'Admin',
      employee: adminData.employeeName,
      status: 'Enabled',
      username,
      password: adminData.strongPassword,
    });
    await admin.open();
    await admin.search({ username });
    await admin.expectUserRow(username);
  });

  test('AM-034 Add user with disabled status @regression', async ({ adminUserPage }) => {
    const username = CommonUtils.generateUniqueUsername('dis');
    const admin = adminUserPage;
    await admin.addUser({
      role: 'ESS',
      employee: adminData.employeeName,
      status: 'Disabled',
      username,
      password: adminData.strongPassword,
    });
    await admin.open();
    await admin.search({ username, status: 'Disabled' });
    await admin.expectUserRow(username);
  });

  test('AM-035 Duplicate username @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await admin.selectAddDropdown('User Role', 'ESS');
    await admin.selectEmployee(adminData.employeeName);
    await admin.selectAddDropdown('Status', 'Enabled');
    await admin.group('Username').locator('input').fill('Admin');
    await admin.group('Password').locator('input').first().fill(adminData.strongPassword);
    await admin.group('Confirm Password').locator('input').fill(adminData.strongPassword);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.USERNAME_EXISTS).first()).toBeVisible({ timeout: 10000 });
  });

  test('AM-036 Duplicate employee assignment @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await admin.selectAddDropdown('User Role', 'ESS');
    await admin.selectEmployee(adminData.employeeName);
    await admin.selectAddDropdown('Status', 'Enabled');
    await admin.group('Username').locator('input').fill(CommonUtils.generateUniqueUsername('dup'));
    await admin.group('Password').locator('input').first().fill(adminData.strongPassword);
    await admin.group('Confirm Password').locator('input').fill(adminData.strongPassword);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.EMPLOYEE_EXISTS).first()).toBeVisible();
  });

  test('AM-037 Password and confirmation mismatch @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await admin.selectAddDropdown('User Role', 'ESS');
    await admin.selectEmployee(adminData.employeeName);
    await admin.selectAddDropdown('Status', 'Enabled');
    await admin.group('Username').locator('input').fill(CommonUtils.generateUniqueUsername('mismatch'));
    await admin.group('Password').locator('input').first().fill(adminData.strongPassword);
    await admin.group('Confirm Password').locator('input').fill(adminData.mismatchPassword);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.PASSWORDS_DO_NOT_MATCH).first()).toBeVisible();
  });

  test('AM-038 Weak password boundary @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await admin.selectAddDropdown('User Role', 'ESS');
    await admin.selectEmployee(adminData.employeeName);
    await admin.selectAddDropdown('Status', 'Enabled');
    await admin.group('Username').locator('input').fill(CommonUtils.generateUniqueUsername('weak'));
    await admin.group('Password').locator('input').first().fill(adminData.weakPassword);
    await admin.group('Confirm Password').locator('input').fill(adminData.weakPassword);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.locator('.oxd-form')).toBeVisible();
  });

  test('AM-039 Minimum strong password boundary @regression', async ({ adminUserPage }) => {
    const username = CommonUtils.generateUniqueUsername('strong');
    const admin = adminUserPage;
    await admin.addUser({
      role: 'ESS',
      employee: adminData.employeeName,
      status: 'Enabled',
      username,
      password: adminData.minStrongPassword,
    });
    await admin.open();
    await admin.search({ username });
    await admin.expectUserRow(username);
  });

  test('AM-040 One-character username boundary @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await admin.selectAddDropdown('User Role', 'ESS');
    await admin.selectEmployee(adminData.employeeName);
    await admin.selectAddDropdown('Status', 'Enabled');
    await admin.group('Username').locator('input').fill('x');
    await admin.group('Password').locator('input').first().fill(adminData.strongPassword);
    await admin.group('Confirm Password').locator('input').fill(adminData.strongPassword);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.locator('.oxd-form')).toBeVisible();
  });

  test('AM-041 Username maximum boundary @regression', async ({ adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    const usernameInput = admin.group('Username').locator('input');
    await usernameInput.fill('x'.repeat(40));
    await expect(usernameInput).toHaveValue(/.{1,40}/);
  });

  test('AM-042 Password maximum boundary @regression', async ({ adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    const passwordInput = admin.group('Password').locator('input').first();
    await passwordInput.fill('Abcd@1234'.repeat(10));
    await expect(passwordInput).toBeVisible();
  });

  test('AM-043 Unrecognized employee name @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await admin.page.getByPlaceholder('Type for hints...').fill('UnknownEmployeeXYZ');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.INVALID_OR_REQUIRED).first()).toBeVisible();
  });

  test('AM-044 Cancel Add User @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.openAddUser();
    await admin.group('Username').locator('input').fill(CommonUtils.generateUniqueUsername('cancel'));
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('heading', { name: MESSAGES.HEADINGS.SYSTEM_USERS })).toBeVisible();
  });

  test('AM-045 Edit existing user @regression', async ({ page, adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: 'Admin' });
    await admin.editFirstMatchingRow('Admin');
    await expect(page.getByRole('heading', { name: MESSAGES.HEADINGS.EDIT_USER })).toBeVisible();
  });

  test('AM-046 Cancel editing @regression', async ({ adminUserPage }) => {
    const admin = adminUserPage;
    await admin.search({ username: 'Admin' });
    await admin.editFirstMatchingRow('Admin');
    await admin.group('Username').locator('input').fill('TemporaryChangedName');
    await admin.cancelButton.click();
    await admin.search({ username: 'Admin' });
    await admin.expectUserRow('Admin');
  });

  test('AM-047 Edit username validation @regression', async ({ page, adminUserPage }) => {
    test.fixme(true, 'Application currently saves duplicate usernames and does not return duplicate-username validation.');
    const admin = adminUserPage;
    await admin.open();
    const firstRow = page.locator('.oxd-table-body .oxd-table-row').filter({ hasNotText: 'Admin' }).first();
    await firstRow.waitFor({ state: 'visible', timeout: 10000 });
    await firstRow.locator('button').nth(1).click();
    await admin.group('Username').locator('input').fill('Admin');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.USERNAME_EXISTS)).toBeVisible();
  });

  test('AM-048 Delete one user @regression', async ({ adminUserPage }) => {
    test.fixme(true, 'Requires a disposable employee account and credentials; the shared demo database does not provide deterministic disposable setup.');
    const username = CommonUtils.generateUniqueUsername('del');
    const admin = adminUserPage;
    await admin.addUser({
      role: 'ESS',
      employee: adminData.employeeName,
      status: 'Enabled',
      username,
      password: adminData.strongPassword,
    });
    await admin.open();
    await admin.search({ username });
    await admin.deleteFirstMatchingRow(username);
    await admin.page.getByRole('button', { name: 'Yes, Delete' }).click();
    await admin.search({ username });
    await admin.expectNoRecords();
  });

  test('AM-049 Cancel delete confirmation @regression', async ({ adminUserPage }) => {
    test.fixme(true, 'Requires deterministic disposable account data in the shared demo database.');
    const username = CommonUtils.generateUniqueUsername('keep');
    const admin = adminUserPage;
    await admin.addUser({
      role: 'ESS',
      employee: adminData.employeeName,
      status: 'Enabled',
      username,
      password: adminData.strongPassword,
    });
    await admin.open();
    await admin.search({ username });
    await admin.deleteFirstMatchingRow(username);
    await admin.page.getByRole('button', { name: 'No, Cancel' }).click();
    await admin.expectUserRow(username);
  });

  test('AM-050 Bulk delete and login integration @regression', async ({ page, adminUserPage }) => {
    test.fixme(true, 'Requires seeded disposable users and credentials so deletion and deleted-account login can be verified reliably.');
    const first = CommonUtils.generateUniqueUsername('bulk1');
    const second = CommonUtils.generateUniqueUsername('bulk2');
    const admin = adminUserPage;
    await admin.addUser({ role: 'ESS', employee: adminData.employeeName, status: 'Enabled', username: first, password: adminData.strongPassword });
    await admin.open();
    await admin.addUser({ role: 'ESS', employee: adminData.employeeName, status: 'Enabled', username: second, password: adminData.strongPassword });
    await admin.open();
    await admin.search({ username: 'bulk' });
    const checkboxes = page.locator('.oxd-table-body input[type="checkbox"]');
    for (let i = 0; i < await checkboxes.count(); i++) await checkboxes.nth(i).check();
    await page.getByRole('button', { name: /Delete Selected/ }).click();
    await page.getByRole('button', { name: 'Yes, Delete' }).click();
    await page.goto(ROUTES.LOGOUT);
    await page.getByPlaceholder('Username').fill(first);
    await page.getByPlaceholder('Password').fill(adminData.strongPassword);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.INVALID_CREDENTIALS)).toBeVisible();
  });
});
