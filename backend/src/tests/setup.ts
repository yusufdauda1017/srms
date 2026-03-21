import "dotenv/config";

/**
 * Jest Setup File
 * Runs before all tests to initialize database and services
 */

// Suppress console logs during tests unless explicitly needed
const originalLog = console.log;
const originalError = console.error;

beforeAll(() => {
  // Optionally reduce noise from logger
  if (process.env.DEBUG !== "true") {
    console.log = jest.fn();
  }
});

afterAll(() => {
  console.log = originalLog;
  console.error = originalError;
});

// Set test environment variables
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key-do-not-use-in-production";
process.env.REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@localhost:5432/srms_platform";
