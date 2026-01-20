import { Module, forwardRef } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { ConfigModule } from "@nestjs/config"
import { Token } from "./entities/token.entity"
import { TokenService } from "./token.service"
import { TokenController } from "./token.controller"
import { TokenGateway } from "./token.gateway"
import { UserModule } from "@modules/user/user.module"

@Module({
  imports: [TypeOrmModule.forFeature([Token]), ConfigModule, UserModule],
  controllers: [TokenController],
  providers: [TokenService, TokenGateway],
  exports: [TokenService, TokenGateway],
})
export class TokenModule {}
