import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { ImageUploadService } from "./image-upload.service"
import { ImageUploadController } from "./image-upload.controller"
import { I18nContext } from "nestjs-i18n"
@Module({
  imports: [ConfigModule],
  controllers: [ImageUploadController],
  providers: [ImageUploadService, I18nContext],
  exports: [ImageUploadService],
})
export class ImageUploadModule {}
