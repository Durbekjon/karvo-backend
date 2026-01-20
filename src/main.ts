//src/main.ts
import { NestFactory } from "@nestjs/core"
import { AppModule } from "./app.module"
import cors from "@fastify/cors"
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify"
import fastifyHelmet from "@fastify/helmet"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import { I18nValidationPipe } from "nestjs-i18n"
import multipart from "@fastify/multipart"
import { ConfigService } from "@nestjs/config"
import { PerformanceInterceptor } from "@common/interceptors/performance.interceptor"
import { CorrelationIdInterceptor } from "@common/interceptors/correlation-id.interceptor"
import fastifyCompress from "@fastify/compress"
import fastifyRateLimit from "@fastify/rate-limit"

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
  )

  const configService = app.get(ConfigService)
  const nodeEnv = configService.get<string>("NODE_ENV") || "development"
  const swaggerEnabled = configService.get<string>("SWAGGER_ENABLED") === "true"

  await app.register(fastifyHelmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:", "http:", "*"], // Allow images from any source
      },
    },
  })

  await app.register(fastifyCompress, {
    encodings: ["gzip", "deflate"],
    threshold: 1024, // Only compress responses > 1KB
  })

  if (nodeEnv === "development") {
    await app.register(cors, {
      origin: true,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      exposedHeaders: ["Content-Range"],
    })
  } else {
    await app.register(cors, {
      origin: true,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      exposedHeaders: ["Content-Range"],
    })
  }
  await app.register(multipart, {
    limits: {
      fileSize: 100 * 1024 * 1024, // 100 MB per file
      files: 10, // Maximum 10 files per request
      fieldSize: 1024 * 1024, // 1 MB per field
    },
  })

  // Register rate limiting
  // Configure rate limits via environment variables with sensible defaults
  const rateLimitMax = parseInt(
    configService.get<string>("RATE_LIMIT_MAX") || "10000",
    10
  )
  const rateLimitTimeWindow = parseInt(
    configService.get<string>("RATE_LIMIT_TIME_WINDOW") || "30000",
    10
  )

  await app.register(fastifyRateLimit, {
    max: rateLimitMax, // Maximum number of requests
    timeWindow: rateLimitTimeWindow, // Time window in milliseconds (default: 1 minute)
    skipOnError: false, // Don't skip rate limiting on errors
    enableDraftSpec: false, // Use stable rate limit headers
    addHeaders: {
      // Add rate limit headers to responses
      "x-ratelimit-limit": true,
      "x-ratelimit-remaining": true,
      "x-ratelimit-reset": true,
      "retry-after": true,
    },
    // Custom key generator: use IP address
    keyGenerator: (request) => {
      // Nginx yoki boshqa proxy orqasida bo‘lsa, x-forwarded-for dan olish
      const xForwardedFor = request.headers["x-forwarded-for"]
      let ip = ""

      if (xForwardedFor) {
        // Ko‘p IP bo‘lishi mumkin, birinchisini olish kerak
        ip = Array.isArray(xForwardedFor)
          ? xForwardedFor[0].split(",")[0].trim()
          : xForwardedFor.split(",")[0].trim()
      } else if (request.headers["x-real-ip"]) {
        ip = request.headers["x-real-ip"] as any
      } else if (request.ip) {
        ip = request.ip
      } else if (request.socket?.remoteAddress) {
        ip = request.socket.remoteAddress
      } else {
        ip = "unknown"
      }

      return ip
    },
    // Custom error response
    errorResponseBuilder: (request, context) => {
      return {
        success: false,
        message: "Too many requests, please try again later",
        error: "RATE_LIMIT_EXCEEDED",
        statusCode: 429,
        retryAfter: Math.ceil(context.ttl / 1000), // Retry after in seconds
      }
    },
  })

  // Register global interceptors
  // Note: Static files bypass these interceptors due to Fastify's static plugin
  app.useGlobalInterceptors(
    new CorrelationIdInterceptor(),
    new PerformanceInterceptor()
  )
  app.useGlobalPipes(
    new I18nValidationPipe({
      transform: true, // Crucial for nested DTOs
      transformOptions: {
        enableImplicitConversion: true,
      },
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: false, // Throw error for non-whitelisted properties
      disableErrorMessages: false, // Enable detailed error messages
    })
  )

  // Global Translation Interceptor
  const { TranslationInterceptor } = await import(
    "./interceptors/translation/translation.interceptor"
  )
  const { I18nService } = await import("nestjs-i18n")
  const i18nService = app.get(I18nService) as any
  // app.useGlobalInterceptors(new TranslationInterceptor(i18nService))

  // Global HTTP Exception Filter for translated errors
  const { HttpExceptionFilter } = await import(
    "./filters/http-exception.filter"
  )
  app.useGlobalFilters(new HttpExceptionFilter(i18nService))

  if (swaggerEnabled === true) {
    const config = new DocumentBuilder()
      .setTitle("KARVO E-commerce API")
      .setVersion("2.0.0")
      .setDescription("The KARVO API description")
      .addBearerAuth(
        {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          name: "Authorization",
          in: "header",
        },
        "access-token"
      )
      .build()
        // Create document directly instead of using a function to avoid caching issues
        const document = SwaggerModule.createDocument(app, config)

        SwaggerModule.setup("docs", app, document, {
          customSiteTitle: "KARVO API Documentation",
          swaggerOptions: {
            docExpansion: "none",
            defaultModelsExpandDepth: -1,
            showRequestDuration: true,
          },
        })
  }

  await app.listen(process.env.PORT ?? 3000, "0.0.0.0")
}

bootstrap()
