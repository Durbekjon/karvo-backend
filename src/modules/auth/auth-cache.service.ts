// @modules/auth/auth-cache.service.ts
import { Injectable, Inject } from "@nestjs/common"
import { CACHE_SERVICE, ICacheService } from "@common/cache/cache.module"
import { User } from "@modules/user/entities/user.entity"

@Injectable()
export class AuthCacheService {
  private readonly CACHE_TTL = 300 // 5 minutes
  private readonly USER_CACHE_PREFIX = "auth:user:"
  private readonly LOGIN_ATTEMPT_PREFIX = "auth:attempts:"

  constructor(
    @Inject(CACHE_SERVICE)
    private readonly cacheService: ICacheService
  ) {}

  /**
   * Cache user data for faster login lookups
   */
  async cacheUser(user: User): Promise<void> {
    const key = `${this.USER_CACHE_PREFIX}${user.phone}`
    await this.cacheService.set(key, {
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      status: user.status,
      password: user.password,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }, this.CACHE_TTL)
  }

  /**
   * Get cached user data
   */
  async getCachedUser(phone: string): Promise<Partial<User> | null> {
    const key = `${this.USER_CACHE_PREFIX}${phone}`
    const result = await this.cacheService.get(key)
    return result || null
  }

  /**
   * Cache failed login attempts for rate limiting
   */
  async recordFailedLoginAttempt(phone: string): Promise<void> {
    const key = `${this.LOGIN_ATTEMPT_PREFIX}${phone}`
    const attempts = await this.cacheService.get<number>(key) || 0
    await this.cacheService.set(key, attempts + 1, 900) // 15 minutes
  }

  /**
   * Get failed login attempts count
   */
  async getFailedLoginAttempts(phone: string): Promise<number> {
    const key = `${this.LOGIN_ATTEMPT_PREFIX}${phone}`
    return await this.cacheService.get<number>(key) || 0
  }

  /**
   * Clear failed login attempts on successful login
   */
  async clearFailedLoginAttempts(phone: string): Promise<void> {
    const key = `${this.LOGIN_ATTEMPT_PREFIX}${phone}`
    await this.cacheService.delPrefix(key)
  }

  /**
   * Invalidate user cache when user data changes
   */
  async invalidateUserCache(phone: string): Promise<void> {
    const key = `${this.USER_CACHE_PREFIX}${phone}`
    await this.cacheService.delPrefix(key)
  }
}
