/**
 * @file testDataReader.js
 * Utility to load and parse test data files safely.
 */
const fs = require('fs');
const path = require('path');

class TestDataReader {
  /**
   * Reads a JSON test data file from the test-data directory.
   * @param {string} relativeFilePath
   * @returns {object}
   */
  static readJson(relativeFilePath) {
    const fullPath = path.isAbsolute(relativeFilePath)
      ? relativeFilePath
      : path.resolve(process.cwd(), 'test-data', relativeFilePath);

    if (!fs.existsSync(fullPath)) {
      throw new Error(`[TestDataReader] Test data file not found at: ${fullPath}`);
    }

    const rawData = fs.readFileSync(fullPath, 'utf-8');
    try {
      return JSON.parse(rawData);
    } catch (err) {
      throw new Error(`[TestDataReader] Failed to parse JSON in ${fullPath}: ${err.message}`);
    }
  }
}

module.exports = { TestDataReader };
