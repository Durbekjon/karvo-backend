import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from "@nestjs/common"
import { Observable } from "rxjs"
import { tap } from "rxjs/operators"

@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  private readonly logger = new Logger(PerformanceInterceptor.name)

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest()
    const method = request.method
    const url = request.url
    // Fastify request object uses headers instead of get()
    const userAgent = request.headers["user-agent"] || ""
    const ip = request.ip || request.connection?.remoteAddress || "unknown"

    const startTime = Date.now()

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse()
        const statusCode = response.statusCode
        const responseTime = Date.now() - startTime

        // Log performance metrics
        const logMessage = `${method} ${url} ${statusCode} - ${responseTime}ms`

        if (responseTime > 1000) {
          this.logger.warn(`🐌 Slow request: ${logMessage} - IP: ${ip}`)
        } else if (responseTime > 500) {
          this.logger.log(`⚠️ Medium request: ${logMessage}`)
        } else {
          this.logger.debug(`✅ Fast request: ${logMessage}`)
        }

        // Add performance headers (Fastify style)
        if (response.header) {
          response.header("X-Response-Time", `${responseTime}ms`)
          response.header("X-Timestamp", new Date().toISOString())
        }
      })
    )
  }
}
