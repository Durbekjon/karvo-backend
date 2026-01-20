import { Module, forwardRef } from "@nestjs/common"
import { OrderGateway } from "@modules/order/gateways/order.gateway"
import { OrderModule } from "@modules/order/order.module"
import { UserModule } from "@modules/user/user.module"
import { AuthModule } from "@modules/auth/auth.module"

@Module({
  imports: [
    forwardRef(() => OrderModule),
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
  ],
  providers: [OrderGateway],
  exports: [OrderGateway],
})
export class GatewaysModule {}
