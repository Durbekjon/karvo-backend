import { Module } from "@nestjs/common"
import { SubcategoryTranslationService } from "./subcategory-translation.service"
import { SubcategoryTranslationController } from "./subcategory-translation.controller"

@Module({
  controllers: [SubcategoryTranslationController],
  providers: [SubcategoryTranslationService],
})
export class SubcategoryTranslationModule {}
