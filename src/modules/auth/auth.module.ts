// @modules/auth/auth.module.ts
import { Module } from "@nestjs/common"
import { AuthService } from "./auth.service"
import { AuthController } from "./auth.controller"
import { UserModule } from "@modules/user/user.module"
import { FacebookModule } from "@/modules/facebook/facebook.module"
import { JwtModule } from "@nestjs/jwt"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { JwtStrategy } from "./strategies/jwt.strategy"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Client } from "src/modules/client/entities/client.entity"
import { OtpService } from "./otp.service"
// import { JwtAuthGuard } from "./guards/jwt-auth.guard"
import { AuthUtilsService } from "./auth-utils.service"
import { Address } from "@modules/address/entities/address.entity"
import { User } from "@modules/user/entities/user.entity"
import { AuthCacheService } from "./auth-cache.service"

@Module({
  imports: [
    UserModule,
    FacebookModule,
    ConfigModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        secret: config.get<string>("JWT_SECRET"),
        signOptions: { expiresIn: "1y" },
      }),
      global: true,
    }),
    TypeOrmModule.forFeature([Client, Seller, Address, User]), // Add your entities here if needed
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    OtpService,
    AuthUtilsService,
    AuthCacheService,
  ],
  exports: [AuthService, AuthUtilsService, AuthCacheService],
})
export class AuthModule {}
