/**
 * @file adminTestData.js
 * Dynamic and static test datasets for OrangeHRM tests, integrating environment variables.
 */
const { config } = require('../config/environmentConfig');

const loginData = {
  validAdmin: {
    username: config.credentials.admin.username,
    password: config.credentials.admin.password,
  },
  invalidCases: [
    { name: 'AM-003 Empty username', username: '', password: config.credentials.admin.password, field: 'Username' },
    { name: 'AM-004 Empty password', username: config.credentials.admin.username, password: '', field: 'Password' },
    { name: 'AM-006 Invalid username', username: 'InvalidUserXYZ', password: config.credentials.admin.password },
    { name: 'AM-007 Invalid password', username: config.credentials.admin.username, password: 'WrongPassword123!' },
    { name: 'AM-008 Whitespace credentials', username: '   ', password: '   ' },
  ],
};

const adminData = {
  employeeName: config.testData.defaultEmployeeName,
  essUser: {
    role: 'ESS',
    employee: config.testData.defaultEmployeeName,
    status: 'Enabled',
  },
  adminUser: {
    role: 'Admin',
    employee: config.testData.defaultEmployeeName,
    status: 'Enabled',
  },
  strongPassword: 'Test@1234',
  weakPassword: 'Test123',
  minStrongPassword: 'Abcd@123',
  mismatchPassword: 'Different@1234',
};

module.exports = { loginData, adminData };
