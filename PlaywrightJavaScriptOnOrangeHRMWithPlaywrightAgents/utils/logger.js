/**
 * @file logger.js
 * Standardized logging utility for test execution and debugging.
 */
const LOG_LEVELS = {
  debug: 0,
  info: 1,
  step: 2,
  warn: 3,
  error: 4,
};

class Logger {
  constructor(context = 'Framework') {
    this.context = context;
    const currentLevel = (process.env.LOG_LEVEL || 'info').toLowerCase();
    this.level = LOG_LEVELS[currentLevel] !== undefined ? LOG_LEVELS[currentLevel] : LOG_LEVELS.info;
  }

  format(level, message, details = '') {
    const timestamp = new Date().toISOString();
    const detailStr = details ? ` | ${typeof details === 'object' ? JSON.stringify(details) : details}` : '';
    return `[${timestamp}] [${level.toUpperCase()}] [${this.context}]: ${message}${detailStr}`;
  }

  debug(message, details) {
    if (this.level <= LOG_LEVELS.debug) {
      console.debug(this.format('debug', message, details));
    }
  }

  info(message, details) {
    if (this.level <= LOG_LEVELS.info) {
      console.log(this.format('info', message, details));
    }
  }

  step(stepName, details) {
    if (this.level <= LOG_LEVELS.step) {
      console.log(this.format('step', `--> STEP: ${stepName}`, details));
    }
  }

  warn(message, details) {
    if (this.level <= LOG_LEVELS.warn) {
      console.warn(this.format('warn', message, details));
    }
  }

  error(message, error) {
    if (this.level <= LOG_LEVELS.error) {
      const errDetail = error instanceof Error ? error.stack || error.message : error;
      console.error(this.format('error', message, errDetail));
    }
  }

  child(subContext) {
    return new Logger(`${this.context}:${subContext}`);
  }
}

const logger = new Logger('PlaywrightFramework');

module.exports = { Logger, logger };
