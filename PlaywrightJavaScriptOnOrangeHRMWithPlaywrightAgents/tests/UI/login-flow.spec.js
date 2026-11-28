/**
 * @file login-flow.spec.js
 * Comprehensive automated tests for OrangeHRM authentication flows.
 * @tags @smoke, @regression
 */
const { test, expect } = require('../../fixtures/customFixtures');
const { ROUTES } = require('../../constants/routes');
const { MESSAGES } = require('../../constants/messages');
const { loginData } = require('../../test-data/adminTestData');

test.describe('OrangeHRM Login Flow', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('AM-001 Valid administrator login @smoke @regression', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.login(loginData.validAdmin.username, loginData.validAdmin.password);
    await dashboardPage.expectLoaded();
    await expect(page).toHaveURL(new RegExp(ROUTES.DASHBOARD));
  });

  test('AM-002 Valid login from direct Admin URL @regression', async ({ page, loginPage }) => {
    await page.goto(ROUTES.ADMIN_SYSTEM_USERS);
    await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
    await loginPage.login(loginData.validAdmin.username, loginData.validAdmin.password);
    await expect(page).toHaveURL(new RegExp(`${ROUTES.ADMIN_SYSTEM_USERS}|dashboard`));
  });

  for (const data of loginData.invalidCases) {
    test(`${data.name} @regression`, async ({ loginPage }) => {
      await loginPage.login(data.username, data.password);
      if (data.field) {
        await loginPage.expectRequiredField(data.field);
      } else if (data.name.includes('Whitespace')) {
        await loginPage.expectRequiredField('Username');
      } else {
        await loginPage.expectInvalidCredentials();
      }
    });
  }

  test('AM-005 Both credentials empty @regression', async ({ loginPage }) => {
    await loginPage.login('', '');
    await loginPage.expectRequiredField('Username');
    await loginPage.expectRequiredField('Password');
  });

  test('AM-009 Case-sensitive password @regression', async ({ loginPage }) => {
    await loginPage.login('Admin', 'Admin123');
    await loginPage.expectInvalidCredentials();
  });

  test('AM-010 Forgot password navigation @regression', async ({ page, loginPage }) => {
    await loginPage.clickForgotPassword();
    await expect(page).toHaveURL(new RegExp(ROUTES.FORGOT_PASSWORD));
  });

  test('AM-011 Forgot password blank username @regression', async ({ page, loginPage }) => {
    await loginPage.clickForgotPassword();
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(page.getByText(MESSAGES.VALIDATION.REQUIRED)).toBeVisible();
  });

  test('AM-012 Forgot password unknown username @regression', async ({ page, loginPage }) => {
    await loginPage.clickForgotPassword();
    await page.getByPlaceholder('Username').fill('UnknownResetUser123');
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(page.getByText(MESSAGES.SUCCESS.RESET_LINK_SENT)).toBeVisible();
  });

  test('AM-013 Session logout @smoke @regression', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.login(loginData.validAdmin.username, loginData.validAdmin.password);
    await dashboardPage.expectLoaded();
    await dashboardPage.logout();
    await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
  });

  test('AM-014 Browser refresh after login @regression', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.login(loginData.validAdmin.username, loginData.validAdmin.password);
    await page.reload();
    await dashboardPage.expectLoaded();
  });

  test('AM-015 Protected route after logout @regression', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.login(loginData.validAdmin.username, loginData.validAdmin.password);
    await dashboardPage.logout();
    await page.goto(ROUTES.ADMIN_SYSTEM_USERS);
    await expect(page).toHaveURL(new RegExp(ROUTES.LOGIN));
  });
});
