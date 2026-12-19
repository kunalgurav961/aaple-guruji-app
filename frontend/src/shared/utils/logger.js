/* eslint-disable no-console */
// Logs only in development, so responses/user data never end up in a production console.
const isDev = import.meta.env.DEV;

export const logger = {
  info: (...args) => isDev && console.info(...args),
  warn: (...args) => isDev && console.warn(...args),
  error: (...args) => isDev && console.error(...args),
};
