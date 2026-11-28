/**
 * @file environmentConfig.js
 * Centralized environment configuration and validation module.
 */
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env if present
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const ENV_URLS = {
  dev: process.env.BASE_URL_DEV || 'https://opensource-demo.orangehrmlive.com',
  qa: process.env.BASE_URL_QA || 'https://opensource-demo.orangehrmlive.com',
  staging: process.env.BASE_URL_STAGING || 'https://opensource-demo.orangehrmlive.com',
  prod: process.env.BASE_URL_PROD || 'https://opensource-demo.orangehrmlive.com',
};

const currentEnv = (process.env.ENV || 'qa').toLowerCase();
const baseURL = process.env.BASE_URL || ENV_URLS[currentEnv] || ENV_URLS.qa;

const config = {
  env: currentEnv,
  baseURL: baseURL.replace(/\/+$/, ''), // strip trailing slash
  credentials: {
    admin: {
      username: process.env.ADMIN_USERNAME || 'Admin',
      password: process.env.ADMIN_PASSWORD || 'admin123',
    },
  },
  testData: {
    defaultEmployeeName: process.env.DEFAULT_EMPLOYEE_NAME || 'John Doe',
  },
  execution: {
    headless: process.env.HEADLESS !== 'false',
    workers: process.env.CI ? 1 : Number(process.env.WORKERS) || 1,
    retries: process.env.CI ? 2 : Number(process.env.RETRIES) || 0,
    actionTimeout: Number(process.env.ACTION_TIMEOUT) || 15000,
    navigationTimeout: Number(process.env.NAVIGATION_TIMEOUT) || 30000,
    expectTimeout: Number(process.env.EXPECT_TIMEOUT) || 10000,
    logLevel: process.env.LOG_LEVEL || 'info',
  },
};

/**
 * Validates that essential configuration variables are present.
 * Fails fast with descriptive errors to prevent misleading test failures.
 */
function validateConfig() {
  const missing = [];
  if (!config.baseURL) missing.push('BASE_URL');
  if (!config.credentials.admin.username) missing.push('ADMIN_USERNAME');
  if (!config.credentials.admin.password) missing.push('ADMIN_PASSWORD');

  if (missing.length > 0) {
    throw new Error(
      `[Configuration Error] Missing required environment variables: ${missing.join(', ')}.\n` +
      'Please check your .env file or environment definitions.'
    );
  }
}

validateConfig();

module.exports = { config };
