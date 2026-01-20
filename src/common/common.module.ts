import { Module, Global } from "@nestjs/common"
import { ImageDeletionService } from "./services/image-deletion.service"
import { ImageUploadModule } from "../modules/image-upload/image-upload.module"
import { ImageUploadService } from "../modules/image-upload/image-upload.service"
import { LoggerService } from "./logger/logger.service"
import { CacheModule } from "./cache/cache.module"

@Global()
@Module({
  imports: [ImageUploadModule, CacheModule],
  providers: [ImageDeletionService, ImageUploadService, LoggerService],
  exports: [ImageDeletionService, LoggerService, CacheModule],
})
export class CommonModule {}
