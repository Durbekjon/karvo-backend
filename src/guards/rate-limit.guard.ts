import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"

interface RateLimitStore {
  [key: string]: {
    count: number
    resetTime: number
  }
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private store: RateLimitStore = {}

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest()
    const response = context.switchToHttp().getResponse()

    // Get rate limit settings from decorator or use defaults
    const limit =
      this.reflector.get<number>("rateLimit", context.getHandler()) || 100
    const windowMs =
      this.reflector.get<number>("rateLimitWindow", context.getHandler()) ||
      60000 // 1 minute

    const key = this.generateKey(request)
    const now = Date.now()

    // Clean up expired entries
    this.cleanup(now)

    // Get or create rate limit entry
    if (!this.store[key]) {
      this.store[key] = {
        count: 0,
        resetTime: now + windowMs,
      }
    }

    const entry = this.store[key]

    // Reset if window expired
    if (now > entry.resetTime) {
      entry.count = 0
      entry.resetTime = now + windowMs
    }

    // Increment counter
    entry.count++

    // Add rate limit headers
    response.setHeader("X-RateLimit-Limit", limit)
    response.setHeader(
      "X-RateLimit-Remaining",
      Math.max(0, limit - entry.count)
    )
    response.setHeader(
      "X-RateLimit-Reset",
      new Date(entry.resetTime).toISOString()
    )

    // Check if limit exceeded
    if (entry.count > limit) {
      throw new HttpException(
        {
          success: false,
          message: "Too many requests",
          error: "RATE_LIMIT_EXCEEDED",
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          retryAfter: Math.ceil((entry.resetTime - now) / 1000),
        },
        HttpStatus.TOO_MANY_REQUESTS
      )
    }

    return true
  }

  private generateKey(request: any): string {
    // Use IP + User-Agent for rate limiting
    const ip = request.ip || request.connection.remoteAddress
    const userAgent = request.get("User-Agent") || ""
    return `${ip}:${userAgent}`
  }

  private cleanup(now: number): void {
    Object.keys(this.store).forEach((key) => {
      if (now > this.store[key].resetTime + 60000) {
        // Clean up 1 minute after expiry
        delete this.store[key]
      }
    })
  }
}
