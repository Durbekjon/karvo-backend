import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { UpdateSubcategoryTranslationDto } from "src/modules/subcategory-translation/dto/update-subcategory-translation.dto"
import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty } from "class-validator"
import { ObjectWithId } from "src/types/IdInterface"
import { generateMessage } from "src/utils/message-generator"
const Translation = TranslationDtoFactory(UpdateSubcategoryTranslationDto)
export class UpdateSubcategoryDto extends Translation {
  // Update uchun faqat translations kerak
}
