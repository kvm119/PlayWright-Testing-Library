/**
 * @file routes.js
 * Application relative route paths for OrangeHRM.
 */
const ROUTES = Object.freeze({
  LOGIN: '/web/index.php/auth/login',
  LOGOUT: '/web/index.php/auth/logout',
  DASHBOARD: '/web/index.php/dashboard/index',
  ADMIN_SYSTEM_USERS: '/web/index.php/admin/viewSystemUsers',
  ADMIN_SAVE_USER: '/web/index.php/admin/saveSystemUser',
  FORGOT_PASSWORD: '/web/index.php/auth/requestPasswordResetCode',
});

module.exports = { ROUTES };
