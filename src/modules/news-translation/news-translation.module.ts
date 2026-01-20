import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { NewsTranslation } from "./entities/news-translation.entity"

@Module({
  imports: [TypeOrmModule.forFeature([NewsTranslation])],
  exports: [TypeOrmModule],
})
export class NewsTranslationModule {}
