/**
 * @file commonUtils.js
 * Common utility and helper functions.
 */
class CommonUtils {
  /**
   * Generates a unique username with a timestamp suffix, constrained to maxLength.
   * @param {string} prefix
   * @param {number} maxLength
   * @returns {string}
   */
  static generateUniqueUsername(prefix = 'usr', maxLength = 35) {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const combined = `${prefix}_${timestamp}${random}`;
    return combined.slice(0, maxLength);
  }

  /**
   * Generates a random alphanumeric string.
   * @param {number} length
   * @returns {string}
   */
  static generateRandomString(length = 8) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }
}

module.exports = { CommonUtils };
