import { Module } from "@nestjs/common"
import { LangService } from "./lang.service"
import { LangController } from "./lang.controller"
import { Type } from "class-transformer"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Lang } from "./entities/lang.entity"
import { UserModule } from "@modules/user/user.module"

@Module({
  controllers: [LangController],
  providers: [LangService],
  imports: [TypeOrmModule.forFeature([Lang]), UserModule],
})
export class LangModule {}
