// src/core/Logger.js
// Placeholder for a simple logging utility.
export const Logger = {
  info: (...args) => console.log('%c[INFO]%c', 'color: #3498DB; font-weight: bold;', 'color: inherit;', ...args),
  warn: (...args) => console.warn('%c[WARN]%c', 'color: #E67E22; font-weight: bold;', 'color: inherit;', ...args),
  error: (...args) => console.error('%c[ERROR]%c', 'color: #E74C3C; font-weight: bold;', 'color: inherit;', ...args),
  debug: (...args) => console.debug('%c[DEBUG]%c', 'color: #7F8C8D; font-weight: bold;', 'color: inherit;', ...args),
};