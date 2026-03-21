import { createClient, RedisClientType } from "redis";
import { logger } from "@utils/logger";

export interface RedisServiceConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  maxRetries?: number;
  retryStrategy?: (retries: number) => number;
}

/**
 * Redis Service
 * Handles caching and session storage
 */
class RedisService {
  private client: RedisClientType | null = null;
  private config: RedisServiceConfig;
  private isConnected = false;

  constructor(config: RedisServiceConfig) {
    this.config = config;
  }

  /**
   * Connect to Redis
   */
  async connect(): Promise<void> {
    try {
      this.client = createClient({
        socket: {
          host: this.config.host,
          port: this.config.port,
          reconnectStrategy: this.config.retryStrategy || defaultRetryStrategy,
        },
        password: this.config.password,
        database: this.config.db || 0,
      });

      this.client.on("error", (err) => {
        logger.error("Redis error:", err);
        this.isConnected = false;
      });

      this.client.on("connect", () => {
        logger.info("✓ Redis connected");
        this.isConnected = true;
      });

      this.client.on("disconnect", () => {
        logger.warn("Redis disconnected");
        this.isConnected = false;
      });

      await this.client.connect();
    } catch (error) {
      logger.error("Failed to connect to Redis:", error);
      throw error;
    }
  }

  /**
   * Set key with TTL
   */
  async set(
    key: string,
    value: any,
    ttlSeconds?: number
  ): Promise<void> {
    try {
      if (!this.client) throw new Error("Redis not connected");

      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await this.client.setEx(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }

      logger.debug(`Cache SET: ${key}`);
    } catch (error) {
      logger.error(`Redis SET error for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Get key
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      if (!this.client) throw new Error("Redis not connected");

      const value = await this.client.get(key);
      if (!value) return null;

      logger.debug(`Cache HIT: ${key}`);
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error(`Redis GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Delete key
   */
  async delete(key: string): Promise<boolean> {
    try {
      if (!this.client) throw new Error("Redis not connected");

      const result = await this.client.del(key);
      logger.debug(`Cache DELETE: ${key}`);
      return result > 0;
    } catch (error) {
      logger.error(`Redis DELETE error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Clear pattern
   */
  async deletePattern(pattern: string): Promise<number> {
    try {
      if (!this.client) throw new Error("Redis not connected");

      const keys = await this.client.keys(pattern);
      if (keys.length === 0) return 0;

      const deleted = await this.client.del(keys);
      logger.debug(`Cache DELETE PATTERN ${pattern}: ${deleted} keys`);
      return deleted;
    } catch (error) {
      logger.error(`Redis DELETE PATTERN error for ${pattern}:`, error);
      return 0;
    }
  }

  /**
   * Check if connected
   */
  isReady(): boolean {
    return this.isConnected && !!this.client;
  }

  /**
   * Disconnect
   */
  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.disconnect();
      logger.info("✓ Redis disconnected");
    }
  }

  /**
   * Get statistics
   */
  async getStats(): Promise<any> {
    try {
      if (!this.client) return { status: "disconnected" };
      const info = await this.client.info("stats");
      return { status: "connected", info };
    } catch (error) {
      logger.error("Error getting Redis stats:", error);
      return { status: "error", error: String(error) };
    }
  }
}

// Default retry strategy
const defaultRetryStrategy = (retries: number): number => {
  if (retries > 10) {
    return new Error(
      "Max retries exceeded"
    ) as any;
  }
  return Math.min(retries * 50, 500);
};

// Create singleton instance
const config: RedisServiceConfig = {
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || "0"),
};

export const redisService = new RedisService(config);
