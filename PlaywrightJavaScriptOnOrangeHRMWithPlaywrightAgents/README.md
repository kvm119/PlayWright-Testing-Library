# Enterprise Playwright Test Automation Framework

A production-grade, enterprise-scale end-to-end test automation framework built with [Playwright](https://playwright.dev/) and Node.js for **OrangeHRM**. Engineered for reliability, maintainability, modularity, and high-throughput CI/CD pipelines.

---

## 1. Executive Summary & Architectural Overview

This framework is built upon the **Page Object Model (POM)** pattern enhanced by Playwright's native dependency injection system (**Custom Fixtures**), strict separation of concerns, centralized configuration, and dynamic test data management.

### Key Architectural Pillars

| Pillar | Implementation | Benefit |
|---|---|---|
| **Page Object Model (POM)** | Individual Page classes inheriting from `BasePage` | Locators and page interactions are isolated from test scenarios. |
| **Dependency Injection** | Custom fixtures via `test.extend()` in `fixtures/customFixtures.js` | Zero boilerplate in test specs; tests request pre-configured page instances or authenticated sessions. |
| **Resilient Element Handling** | Auto-waiting, web-first assertions, debounced autocomplete filtering | Eliminates flaky `page.waitForTimeout()` sleeps and transient UI state crashes. |
| **Environment Management** | Multi-environment loader (`config/environmentConfig.js`) with `.env` | Safe credentials management, seamless switching between QA, Staging, and Production. |
| **Centralized Constants** | `constants/routes.js` and `constants/messages.js` | Zero magic strings; routes and validation regexes are updated in a single place. |
| **Structured Logging** | Class-level timestamped logger (`utils/logger.js`) | Complete execution audit trail for debugging test failures. |
| **Diagnostic Artifacts** | Automatic failure screenshots, retained video, and action traces | Retained only on failure to keep CI runs lean and fast. |

---

## 2. Directory Structure

```text
PlaywrightWithBe10X/
├── .github/
│   └── workflows/
│       └── playwright.yml            # CI/CD GitHub Actions automated test workflow
├── config/
│   └── environmentConfig.js          # Multi-environment config, URL resolver, and validator
├── constants/
│   ├── messages.js                   # UI validation strings, success regexes, heading titles
│   └── routes.js                     # Application relative routes & URL endpoints
├── fixtures/
│   └── customFixtures.js             # Extended Playwright test with auto-injected page objects & auth
├── helpers/
│   └── authHelper.js                 # Reusable login, logout, and session lifecycle utilities
├── pages/
│   ├── basePage.js                   # Abstract base page with logging, navigation, and screenshots
│   ├── loginPage.js                  # OrangeHRM authentication page actions & locators
│   ├── dashboardPage.js              # OrangeHRM dashboard page actions & navigation
│   └── adminPage.js                  # OrangeHRM Admin (System Users) module page actions
├── specs/
│   ├── admin-manual-tests.md         # Master test specification (AM-001 to AM-050)
│   └── README.md                     # Specs directory documentation
├── test-data/
│   ├── adminTestData.js              # Dynamic test data sets driven by environment variables
│   └── testData.json                 # Static JSON test configuration parameters
├── tests/
│   └── UI/
│       ├── login-flow.spec.js        # Authentication test suite (@smoke, @regression)
│       └── admin-module.spec.js      # System Users management test suite (@smoke, @regression)
├── utils/
│   ├── commonUtils.js                # Utilities (timestamped unique username generators)
│   ├── logger.js                     # Structured console/file logger with timestamps & log levels
│   └── testDataReader.js             # Reusable JSON data loader utility
├── .env.example                       # Environment configuration template
├── .env                              # Local environment variables (git-ignored)
├── .gitignore                        # Git ignore patterns for dependencies, reports, and dumps
├── package.json                      # NPM scripts and project dependencies
├── playwright.config.js              # Central Playwright runner configuration
└── README.md                         # Framework documentation
```

---

## 3. Prerequisites & Installation

### System Requirements
- **Node.js**: `v18.0.0` or higher (Recommended: `v20.x` or `v22.x LTS`)
- **npm**: `v9.0.0` or higher
- **Supported OS**: Windows 10/11, macOS, Linux (Ubuntu 20.04+)

### Step-by-Step Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd PlaywrightWithBe10X
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Install Playwright browser binaries and OS dependencies:**
   ```bash
   npx playwright install --with-deps
   ```
   *(To install only Chromium for faster setup: `npx playwright install chromium`)*

4. **Initialize Environment Variables:**
   Create your local `.env` configuration file from the template:
   ```bash
   cp .env.example .env
   ```

---

## 4. Environment Configuration

All environment configurations are centrally loaded and validated by `config/environmentConfig.js`.

### Environment Variables Reference

| Variable | Description | Default Value | Required |
|---|---|---|:---:|
| `ENV` | Target environment key (`dev`, `qa`, `staging`, `prod`) | `qa` | No |
| `BASE_URL` | Root URL of the application under test | `https://opensource-demo.orangehrmlive.com` | **Yes** |
| `ADMIN_USERNAME` | Administrator account username | `Admin` | **Yes** |
| `ADMIN_PASSWORD` | Administrator account password | `admin123` | **Yes** |
| `DEFAULT_EMPLOYEE_NAME` | Active employee name used for autocomplete searches | `John Doe` | No |
| `HEADLESS` | Whether to run browsers headlessly (`true` or `false`) | `true` | No |
| `WORKERS` | Parallel worker thread count | `1` *(shared demo safety)* | No |
| `RETRIES` | Number of retries on test failure | `0` local, `2` in CI | No |
| `LOG_LEVEL` | Logging verbosity (`debug`, `info`, `warn`, `error`) | `info` | No |
| `ACTION_TIMEOUT` | Maximum timeout for UI actions (clicks, fills) in ms | `15000` | No |
| `EXPECT_TIMEOUT` | Maximum timeout for web-first assertions in ms | `10000` | No |

### Switching Environments
You can run tests against different environments by setting `ENV` in your `.env` or CLI:
```bash
# Run against Staging
ENV=staging npm test
```

---

## 5. Running Tests

### Available NPM Scripts

| Command | Description |
|---|---|
| `npm test` | Executes all tests headlessly across configured projects |
| `npm run test:headed` | Executes tests with visible browser windows |
| `npm run test:ui` | Launches the interactive **Playwright UI Mode** runner |
| `npm run test:debug` | Runs tests in step-by-step debug mode with Playwright Inspector |
| `npm run test:smoke` | Executes only tests tagged with `@smoke` |
| `npm run test:regression` | Executes all tests tagged with `@regression` |
| `npm run test:chromium` | Executes all tests on Chromium / Google Chrome |
| `npm run test:firefox` | Executes all tests on Mozilla Firefox |
| `npm run test:webkit` | Executes all tests on WebKit / Apple Safari |
| `npm run report:open` | Serves and opens the interactive HTML test report in your browser |

### Targeted Execution Examples

```bash
# Run only authentication tests on Chromium
npx playwright test tests/UI/login-flow.spec.js --project=chromium

# Run a specific test case by ID
npx playwright test -g "AM-001"

# Run smoke tests in headed mode on Chromium
npm run test:smoke -- --project=chromium --headed
```

---

## 6. Page Object Model (POM) Design

Every page has a dedicated class inheriting from `BasePage`.

### `BasePage` (`pages/basePage.js`)
The root foundation for all Page Objects:
- `this.page`: Playwright `Page` instance.
- `this.logger`: Child logger pre-configured with the class name (e.g. `[PlaywrightFramework:AdminPage]`).
- `goto(path)`: Navigates using relative path (resolved against `baseURL`).
- `waitForUrl(pattern, timeout)`: Auto-waits for URL changes.
- `group(labelText)`: Utility resolving OrangeHRM form input groups (`.oxd-input-group`).
- `takeScreenshot(name)`: Saves full-page timestamped screenshot to `reports/screenshots/`.

### `LoginPage` (`pages/loginPage.js`)
Encapsulates all interaction with the OrangeHRM Login screen:
- **Locators**: `usernameInput`, `passwordInput`, `loginButton`, `forgotPasswordLink`, `invalidCredentialsAlert`.
- **Actions**:
  - `open()`: Navigates to `ROUTES.LOGIN`.
  - `login(username, password)`: Fills credentials and clicks submit.
  - `clickForgotPassword()`: Navigates to password reset.
  - `getRequiredFieldError(fieldName)`: Locates validation text for a specific field.

### `DashboardPage` (`pages/dashboardPage.js`)
Encapsulates navigation and user profile session operations:
- **Locators**: `heading`, `profileMenu`, `logoutMenuItem`, `adminMenuLink`.
- **Actions**:
  - `expectLoaded()`: Asserts dashboard visibility.
  - `openAdmin()`: Clicks sidebar link to Admin module.
  - `logout()`: Opens user dropdown and triggers session logout.

### `AdminPage` (`pages/adminPage.js`)
Encapsulates User Management in the Admin module:
- **Locators**: `addButton`, `searchButton`, `resetButton`, `saveButton`, `cancelButton`, `tableRows`, `employeeHintInput`.
- **Smart Autocomplete (`selectEmployee`)**:
  - Solves the OrangeHRM debounced asynchronous search behavior.
  - Types character sequences with `pressSequentially`.
  - Specifically filters out the transient `Searching....` element.
  - Automatically clicks the verified matching employee.
  - Provides an intelligent fallback search if a synthetic placeholder employee is queried.
- **Actions**:
  - `open()`: Navigates to `ROUTES.ADMIN_SYSTEM_USERS`.
  - `search({ username, role, employee, status })`: Applies filter combinations.
  - `resetSearch()`: Clears active search filters.
  - `addUser({ role, employee, status, username, password })`: Complete user creation workflow.
  - `getUserRow(username)`: Retrieves specific table row locator.
  - `editFirstMatchingRow(username)` / `deleteFirstMatchingRow(username)`: Action triggers on table rows.

---

## 7. Custom Fixtures & Authentication Architecture

Instead of writing repetitive `beforeEach` login routines in every spec, the framework provides custom fixtures in `fixtures/customFixtures.js`:

```javascript
const { test, expect } = require('../../fixtures/customFixtures');

// Example 1: Test using an isolated page object
test('Verify login validation', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login('', '');
  await loginPage.expectRequiredField('Username');
});

// Example 2: Test using a pre-authenticated session directly at Admin module
test('Search user as Admin', async ({ adminUserPage }) => {
  // adminUserPage is ALREADY logged in and navigated to Admin System Users!
  await adminUserPage.search({ username: 'Admin' });
  await adminUserPage.expectUserRow('Admin');
});
```

### Available Fixtures
- `loginPage`: Injected `LoginPage` instance.
- `dashboardPage`: Injected `DashboardPage` instance.
- `adminPage`: Injected `AdminPage` instance.
- `authHelper`: Injected `AuthHelper` instance.
- `authenticatedPage`: Browser `page` that has completed login and loaded Dashboard.
- `adminUserPage`: Pre-authenticated `AdminPage` instance landed on `admin/viewSystemUsers`.

---

## 8. Test Data Management

Test data is completely decoupled from test logic:
- **`test-data/adminTestData.js`**: Dynamic datasets (credentials, roles, boundary strings, invalid credential matrices) integrating runtime environment variables.
- **`test-data/testData.json`**: Static configuration data.
- **`utils/commonUtils.js`**: Provides `CommonUtils.generateUniqueUsername(prefix)` to ensure generated records never collide in shared databases.

---

## 9. Test Suite & Coverage

The framework automates the test cases documented in `specs/admin-manual-tests.md`:

| Test ID Range | Module | Coverage | Tags |
|---|---|---|---|
| **AM-001 - AM-015** | Authentication | Valid Login, Direct URL Redirects, Empty Credentials, Invalid Passwords, Whitespace, Case Sensitivity, Password Reset, Session Logout, Refresh, Protected Routes | `@smoke`, `@regression` |
| **AM-016 - AM-029** | Admin Search & Filters | Open Module, Record Lists, Exact Username, Missing Username, Whitespace, Reset, Role Filters (Admin/ESS), Status Filters (Enabled/Disabled), Employee Filter, Combined Contradictory Filters | `@smoke`, `@regression` |
| **AM-030 - AM-044** | Add User & Validation | Form Opening, Required Validations, Valid ESS User, Valid Admin User, Disabled Status User, Duplicate Username, Duplicate Employee Assignment, Password Mismatch, Weak Password Rules, Strong Password Rules, Boundary Lengths, Unrecognized Employee, Form Cancellation | `@regression` |
| **AM-045 - AM-046** | User Edit | Edit Existing User, Cancel Edit | `@regression` |
| **AM-047 - AM-050** | Edge Cases & Deletions | Duplicate Username Edit, Single Deletion, Cancel Deletion, Bulk Deletion (*Marked `test.fixme` due to shared demo data constraints*) | `@regression` |

---

## 10. Reporting, Artifacts & Diagnostics

### Interactive HTML Report
Run `npm run report:open` to launch the HTML report. It includes:
- Test status and duration.
- Detailed step logs with timestamps.
- Captured screenshots on failure.
- Video recordings for failed runs.
- Interactive Playwright Trace viewer attachment.

### Playwright Trace Inspection
If a test fails, a trace archive is saved to `test-results/`. Inspect it with:
```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```

---

## 11. Developer Guide: How to Extend the Framework

### 1. Adding a New Page Object
Create `pages/pimPage.js`:
```javascript
const { BasePage } = require('./basePage');

class PimPage extends BasePage {
  constructor(page) {
    super(page);
    this.addEmployeeBtn = page.getByRole('button', { name: 'Add' });
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.saveBtn = page.getByRole('button', { name: 'Save' });
  }

  async addEmployee(firstName, lastName) {
    this.logger.info(`Adding employee: ${firstName} ${lastName}`);
    await this.addEmployeeBtn.click();
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.saveBtn.click();
  }
}

module.exports = { PimPage };
```

### 2. Registering in Custom Fixtures
In `fixtures/customFixtures.js`:
```javascript
const { PimPage } = require('../pages/pimPage');

const test = base.extend({
  // ... existing fixtures
  pimPage: async ({ page }, use) => {
    await use(new PimPage(page));
  },
});
```

### 3. Writing the Test Spec
Create `tests/UI/pim-module.spec.js`:
```javascript
const { test, expect } = require('../../fixtures/customFixtures');

test.describe('PIM - Employee Operations', () => {
  test('Add new employee @smoke @regression', async ({ authenticatedPage, pimPage }) => {
    await pimPage.addEmployee('Sarah', 'Connor');
    await expect(pimPage.page.getByText('Successfully Saved')).toBeVisible();
  });
});
```

---

## 12. CI/CD Integration (GitHub Actions)

A fully configured GitHub Actions workflow is located at `.github/workflows/playwright.yml`.

### Workflow Capabilities:
- Runs automatically on `push` and `pull_request` to `main` and `master`.
- Can be triggered manually via `workflow_dispatch`.
- Sets up Node.js with package caching.
- Installs Playwright browser dependencies.
- Runs the test suite headlessly (`npm run test:chromium`).
- Always uploads the interactive HTML report as a CI artifact (retained for 30 days).

---

## 13. Quality Standards & Coding Conventions

- **Locators**: Always prefer accessibility-first locators:
  1. `page.getByRole()`
  2. `page.getByPlaceholder()`
  3. `page.getByText()`
  4. `page.getByTestId()`
  *(Avoid brittle absolute CSS paths or raw XPath)*
- **Waits**: Never use `page.waitForTimeout(ms)`. Rely on Playwright auto-waiting and web-first assertions (`expect(locator).toBeVisible()`).
- **Isolation**: Each test must be independent and capable of running in any order.
- **Logging**: Use `this.logger.info()` or `this.logger.debug()` inside Page Objects rather than raw `console.log`.
