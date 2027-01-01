export const UPLOAD_CONFIG = {
  // 8 MB blocks
  blockSize: 8 * 1024 * 1024,

  // Upload four blocks simultaneously
  concurrency: 4,

  // Retry configuration
  maxRetries: 3,

  // Retry delay
  retryDelayMs: 2000
};