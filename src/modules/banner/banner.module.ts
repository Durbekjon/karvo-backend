// src/banner/banner.module.ts
import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Banner } from "./entities/banner.entity"
import { BannerService } from "./banner.service"
import { BannerController } from "./banner.controller"
import { ImageUploadModule } from "src/modules/image-upload/image-upload.module"
import { CommonModule } from "../../common/common.module"

@Module({
  imports: [
    ImageUploadModule,
    TypeOrmModule.forFeature([Banner]),
    CommonModule,
  ],
  controllers: [BannerController],
  providers: [BannerService],
  exports: [BannerService],
})
export class BannerModule {}
