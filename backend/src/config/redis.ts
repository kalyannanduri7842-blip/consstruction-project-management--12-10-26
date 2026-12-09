import Redis from 'ioredis';
import { env } from './env';

const memoryStore = new Map<string, { value: string; expiresAt: number }>();
let redisClient: Redis | null = null;

if (env.redisUrl) {
  redisClient = new Redis(env.redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1 });
  redisClient.on('error', () => {
    redisClient = null;
  });
}

export function getCacheMode(): string {
  return redisClient ? 'REDIS' : 'IN_MEMORY_FALLBACK';
}

export async function cacheSet(key: string, val: unknown, ttlSeconds = 120): Promise<void> {
  const serialized = JSON.stringify(val);
  if (redisClient) {
    try {
      await redisClient.set(key, serialized, 'EX', ttlSeconds);
      return;
    } catch {
      /* fallback below */
    }
  }
  memoryStore.set(key, { value: serialized, expiresAt: Date.now() + ttlSeconds * 1000 });
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (redisClient) {
    try {
      const hit = await redisClient.get(key);
      return hit ? (JSON.parse(hit) as T) : null;
    } catch {
      /* fallback below */
    }
  }
  const entry = memoryStore.get(key);
  if (!entry || entry.expiresAt < Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return JSON.parse(entry.value) as T;
}

export async function cacheDel(key: string): Promise<void> {
  memoryStore.delete(key);
  if (redisClient) {
    try {
      await redisClient.del(key);
    } catch {
      /* ignore */
    }
  }
}
