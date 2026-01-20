export class SimpleCacheService<T = any> {
  private store = new Map<string, { expireAt: number; value: T }>()

  async get(key: string): Promise<T | undefined> {
    const hit = this.store.get(key)
    if (!hit) return undefined
    if (Date.now() > hit.expireAt) {
      this.store.delete(key)
      return undefined
    }
    return hit.value
  }

  async set(key: string, value: T, ttlSeconds: number) {
    const expireAt = Date.now() + ttlSeconds * 1000
    this.store.set(key, { value, expireAt })
  }

  async del(prefix: string) {
    for (const k of this.store.keys()) {
      if (k.startsWith(prefix)) this.store.delete(k)
    }
  }
}


