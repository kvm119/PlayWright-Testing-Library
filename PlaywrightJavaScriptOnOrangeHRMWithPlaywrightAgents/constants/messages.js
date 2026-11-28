/**
 * @file messages.js
 * Reusable system messages, error texts, and validation regex patterns.
 */
const MESSAGES = Object.freeze({
  VALIDATION: {
    REQUIRED: 'Required',
    INVALID_CREDENTIALS: 'Invalid credentials',
    NO_RECORDS_FOUND: 'No Records Found',
    PASSWORDS_DO_NOT_MATCH: /Passwords do not match|match/i,
    USERNAME_EXISTS: /already exists|exists|Taken/i,
    EMPLOYEE_EXISTS: /already exists|already assigned|employee/i,
    INVALID_OR_REQUIRED: /Invalid|Required/,
  },
  SUCCESS: {
    SUCCESSFULLY_SAVED: /Successfully Saved|Saved/i,
    RESET_LINK_SENT: /Reset Password link sent successfully|successfully/,
  },
  HEADINGS: {
    DASHBOARD: 'Dashboard',
    SYSTEM_USERS: 'System Users',
    ADD_USER: 'Add User',
    EDIT_USER: 'Edit User',
  },
});

module.exports = { MESSAGES };
