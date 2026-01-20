import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"

import { LogEntity } from "./entities/log.entity"
import { OrderLogsController } from "./order-logs.controller"
import { OrderLogsService } from "./order-logs.service"
import { User } from "@modules/user/entities/user.entity"
import { UserModule } from "@modules/user/user.module"

@Module({
  imports: [TypeOrmModule.forFeature([LogEntity, User]),UserModule],
  controllers: [OrderLogsController],
  providers: [OrderLogsService],
  exports: [OrderLogsService],
})
export class OrderLogsModule {}
