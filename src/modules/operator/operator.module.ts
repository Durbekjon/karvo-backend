import { Module } from '@nestjs/common';
import { TypeOrmModule } from "@nestjs/typeorm"
import { OperatorController } from './operator.controller';
import { OperatorService } from './operator.service';
import { Operator } from "./entities/operator.entity"
import { AuthModule } from "@modules/auth/auth.module"
import { UserModule } from "@modules/user/user.module"

@Module({
  imports: [UserModule, AuthModule, TypeOrmModule.forFeature([Operator])],
  controllers: [OperatorController],
  providers: [OperatorService],
  exports: [OperatorService],
})
export class OperatorModule {}
