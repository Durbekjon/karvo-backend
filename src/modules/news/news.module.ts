import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { NewsService } from "./news.service"
import { NewsController } from "./news.controller"
import { News } from "./entities/news.entity"
import { NewsTranslation } from "src/modules/news-translation/entities/news-translation.entity"
import { ImageUploadModule } from "src/modules/image-upload/image-upload.module"
import { CommonModule } from "../../common/common.module"

@Module({
  imports: [
    ImageUploadModule,
    TypeOrmModule.forFeature([News, NewsTranslation]),
    CommonModule,
  ],
  controllers: [NewsController],
  providers: [NewsService],
  exports: [NewsService],
})
export class NewsModule {}
