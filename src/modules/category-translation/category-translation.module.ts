import { Module } from "@nestjs/common"
import { CategoryTranslationService } from "./category-translation.service"
import { CategoryTranslationController } from "./category-translation.controller"
import { TypeOrmModule } from "@nestjs/typeorm"
import { CategoryTranslation } from "./entities/category-translation.entity"

@Module({
  controllers: [CategoryTranslationController],
  providers: [CategoryTranslationService],
  imports: [TypeOrmModule.forFeature([CategoryTranslation])],
})
export class CategoryTranslationModule {}
