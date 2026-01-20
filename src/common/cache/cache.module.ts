import { Global, Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { createClient, RedisClientType } from "redis"

export interface ICacheService {
  get<T = any>(key: string): Promise<T | undefined>
  set<T = any>(key: string, value: T, ttlSeconds: number): Promise<void>
  delPrefix(prefix: string): Promise<void>
}

class InMemoryCacheService implements ICacheService {
  private store = new Map<string, { expireAt: number; value: any }>()
  async get<T = any>(key: string): Promise<T | undefined> {
    const rec = this.store.get(key)
    if (!rec) return undefined
    if (Date.now() > rec.expireAt) {
      this.store.delete(key)
      return undefined
    }
    return rec.value as T
  }
  async set<T = any>(key: string, value: T, ttlSeconds: number) {
    this.store.set(key, { value, expireAt: Date.now() + ttlSeconds * 1000 })
  }
  async delPrefix(prefix: string) {
    for (const k of this.store.keys()) if (k.startsWith(prefix)) this.store.delete(k)
  }
}

class RedisCacheService implements ICacheService {
  constructor(private client: RedisClientType) {}
  async get<T = any>(key: string): Promise<T | undefined> {
    const v = await this.client.get(key)
    return v ? (JSON.parse(v) as T) : undefined
  }
  async set<T = any>(key: string, value: T, ttlSeconds: number) {
    await this.client.set(key, JSON.stringify(value), { EX: ttlSeconds })
  }
  async delPrefix(prefix: string) {
    const iter = this.client.scanIterator({ MATCH: `${prefix}*`, COUNT: 100 })
    for await (const key of iter) await this.client.del(key as unknown as string)
  }
}

export const CACHE_SERVICE = Symbol("CACHE_SERVICE")

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: CACHE_SERVICE,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const host = config.get<string>("REDIS_HOST")
        const port = config.get<string>("REDIS_PORT")
        const password = config.get<string>("REDIS_PASSWORD")
        if (!host || !port) return new InMemoryCacheService()
        try {
          const client: RedisClientType = createClient({
            socket: { host, port: Number(port) },
            password: password || undefined,
          })
          await client.connect()
          return new RedisCacheService(client)
        } catch {
          return new InMemoryCacheService()
        }
      },
    },
  ],
  exports: [CACHE_SERVICE],
})
export class CacheModule {}


