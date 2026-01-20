import { UpdateCategoryTranslationDto } from "@modules/category-translation/dto/update-category-translation.dto"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { ApiProperty, PartialType } from "@nestjs/swagger"
import { IsUUID } from "class-validator"
import { CreateCategoryDto } from "./create-category.dto"
import { UpdateSubcategoryDto } from "src/modules/subcategory/dto/update-subcategory.dto"
import { generateMessage } from "src/utils/message-generator"
const BaseTranslationDto = TranslationDtoFactory(UpdateCategoryTranslationDto)
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {
  // Update uchun faqat iconUrl va translations kerak
}
