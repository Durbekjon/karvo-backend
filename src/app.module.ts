//src/app.module.ts
import { ClassSerializerInterceptor, Module } from "@nestjs/common"

import { ConfigModule, ConfigService } from "@nestjs/config"
import * as path from "path"

import { TypeOrmModule } from "@nestjs/typeorm"
import { UserModule } from "@modules/user/user.module"

import { ClientModule } from "./modules/client/client.module"
import { OrderModule } from "./modules/order/order.module"
import { OrderItemModule } from "./modules/order-item/order-item.module"
import { OrderItemPropertyModule } from "./modules/order-item-property/order-item-property.module"
import { OrderRequestModule } from "./modules/order-request/order-request.module"
import { ProductModule } from "./modules/product/product.module"
import { PropertyModule } from "./modules/property/property.module"
import { PropertyValueModule } from "./modules/property-value/property-value.module"
import { CartModule } from "@modules/cart/cart.module"
import { CategoryModule } from "@modules/category/category.module"
import { SubcategoryModule } from "./modules/subcategory/subcategory.module"
import { ProductPropertyValueModule } from "./modules/product-property-value/product-property-value.module"
import { ProductImageModule } from "./modules/product-image/product-image.module"
import { SliderItemModule } from "./modules/slider-item/slider-item.module"
import { ProductTranslationModule } from "./modules/product-translation/product-translation.module"
import { CategoryTranslationModule } from "@modules/category-translation/category-translation.module"
import { PropertyTranslationModule } from "./modules/property-translation/property-translation.module"
import { PropertyValueTranslationModule } from "./modules/property-value-translation/property-value-translation.module"
import { SubcategoryTranslationModule } from "./modules/subcategory-translation/subcategory-translation.module"

import { AuthModule } from "@modules/auth/auth.module"
import { ImageUploadModule } from "./modules/image-upload/image-upload.module"

import { LangModule } from "./modules/lang/lang.module"

import { ReferralLinkModule } from "./modules/referral-link/referral-link.module"
import {
  I18nModule,
  QueryResolver,
  AcceptLanguageResolver,
  HeaderResolver,
} from "nestjs-i18n"
import { CartItemModule } from "@modules/cart-item/cart-item.module"
import { CartItemPropertyModule } from "@modules/cart-item-property/cart-item-property.module"
import { APP_FILTER } from "@nestjs/core"
import { CustomI18nValidationExceptionFilter } from "./utils/exception.filter"
import { AddressModule } from "@modules/address/address.module"
import { NewsModule } from "@modules/news/news.module"
import { NewsTranslationModule } from "@modules/news-translation/news-translation.module"
import { SellerModule } from "@modules/seller/seller.module"
import { FacebookModule } from "./modules/facebook/facebook.module"
import { ScheduleModule } from "@nestjs/schedule"
// import { SmsModule } from './sms/sms.module';
// import { OtpModule } from './otp/otp.module';
import { StatsModule } from "./modules/stats/stats.module"
import { GatewaysModule } from "./gateways/gateways.module"
import { BannerModule } from "@modules/banner/banner.module"
import { TransactionModule } from "@modules/transaction/transaction.module"
import { AccountLinkModule } from "@modules/account-link/account-link.module"
import { CompetitionModule } from "@modules/competition/competition.module"
import { TelegramModule } from "@modules/telegram/telegram.module"
import { TokenModule } from "@modules/token/token.module"
import { OperatorModule } from "./modules/operator/operator.module"
import { CoinsModule } from "@modules/coins/coins.module"
import { CommonModule } from "./common/common.module"
import { TelegramApiModule } from "./modules/telegram-api/telegram-api.module"
import { OrderLogsModule } from "./modules/order-logs/order-logs.module"
import * as fs from "fs"

export const i18nPath =
  process.env.NODE_ENV === "production"
    ? path.join(process.cwd(), "dist", "i18n") // production (compiled)
    : path.join(process.cwd(), "src", "i18n") // development (ts-node)

// Determine env file path - use file if it exists, otherwise rely on environment variables
const nodeEnv = process.env.NODE_ENV || "development"
const envFilePath = `.env.${nodeEnv}`
const envFileExists = fs.existsSync(envFilePath)

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Only use envFilePath if the file exists (for local development)
      // In Docker, environment variables are passed directly, so file is not needed
      ...(envFileExists ? { envFilePath } : {}),
      cache: true, // 🚀 Cache environment variables
    }),

    ScheduleModule.forRoot(),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      //@ts-ignore
      useFactory: (config: ConfigService) => {
        return {
          type: "postgres",
          host: config.get<string>("DB_HOST"),
          port: parseInt(config.get<string>("DB_PORT") || "5432", 10),
          username: config.get<string>("DB_USER"),
          password: config.get<string>("DB_PASSWORD"),
          database: config.get<string>("DB_NAME"),
          autoLoadEntities: false,
          entities: [path.join(__dirname, "**", "*.entity.{ts,js}")],
          synchronize: false, // Auto-create tables in development

          // 🚀 Performance Optimizations
          extra: {
            // Connection pool settings for node-postgres (pg)
            // These are passed directly to pg.Pool constructor
            max: parseInt(config.get<string>("DB_POOL_MAX") || "50", 10), // Maximum number of connections (increased from 20)
            min: parseInt(config.get<string>("DB_POOL_MIN") || "10", 10), // Minimum number of connections (increased from 5)
            idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
            connectionTimeoutMillis: 10000, // Return an error after 10 seconds if connection cannot be established

            // Query optimization
            statement_timeout: 60000, // 60 seconds (increased from 30s for complex queries)
            query_timeout: 60000, // 60 seconds

            // SSL settings for production
            // ...(config.get<string>("NODE_ENV") === "production" && {
            //   ssl: { rejectUnauthorized: false },
            // }),
          },

          // Logging optimization
          logging:
            config.get<string>("NODE_ENV") !== "production"
              ? ["error", "warn"]
              : false,

          // Cache settings (disabled for now - requires Redis)
          // cache: {
          //   type: "ioredis" as any,
          //   options: {
          //     host: config.get<string>("REDIS_HOST") || "localhost",
          //     port: parseInt(config.get<string>("REDIS_PORT") || "6379", 10),
          //     password: config.get<string>("REDIS_PASSWORD"),
          //   },
          //   duration: 30000, // 30 seconds cache
          // },
        }
      },
    }),
    I18nModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        fallbackLanguage: configService.get("FALLBACK_LANGUAGE", "uz"),

        loaderOptions: {
          path: i18nPath,
          watch: true,
        },
        global: true,
      }),
      resolvers: [
        { use: QueryResolver, options: ["lang"] },
        { use: AcceptLanguageResolver, options: ["accept-language"] },
        new HeaderResolver(["accept-language"]),
      ],
      inject: [ConfigService],
    }),
    // ===== CORE AUTHENTICATION & USER MANAGEMENT =====
    AuthModule,
    UserModule,

    // ===== USER PROFILES & ROLES =====
    ClientModule,
    SellerModule,

    // ===== CONTENT MANAGEMENT & CATALOG =====
    CategoryModule,
    CategoryTranslationModule,
    SubcategoryModule,
    SubcategoryTranslationModule,
    PropertyModule,
    PropertyTranslationModule,
    PropertyValueModule,
    PropertyValueTranslationModule,
    ProductModule,
    ProductTranslationModule,
    ProductImageModule,
    ProductPropertyValueModule,

    // ===== SHOPPING EXPERIENCE =====
    CartModule,
    CartItemModule,
    CartItemPropertyModule,
    AddressModule,

    // ===== ORDER MANAGEMENT =====
    OrderModule,
    OrderItemModule,
    OrderItemPropertyModule,
    OrderRequestModule,

    // ===== MARKETING & ENGAGEMENT =====
    ReferralLinkModule,
    NewsModule,
    NewsTranslationModule,
    BannerModule,
    SliderItemModule,
    CompetitionModule,

    // ===== BUSINESS OPERATIONS =====
    TransactionModule,
    StatsModule,

    // ===== INTEGRATIONS =====
    FacebookModule,
    ImageUploadModule,
    AccountLinkModule,

    // ===== SYSTEM & UTILITIES =====
    LangModule,
    GatewaysModule,
    TelegramModule,
    TokenModule,
    OperatorModule,
    CoinsModule,
    CommonModule,
    TelegramApiModule,
    OrderLogsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: CustomI18nValidationExceptionFilter,
    },
  ],
  exports: [],
})
export class AppModule {}
