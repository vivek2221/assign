export class ApiError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {Array<object>|null} [details]
   */
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
