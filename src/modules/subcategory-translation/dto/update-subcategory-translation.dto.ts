import { PartialType } from "@nestjs/swagger"
import { CreateSubcategoryTranslationDto } from "./create-subcategory-translation.dto"

export class UpdateSubcategoryTranslationDto extends PartialType(
  CreateSubcategoryTranslationDto
) {
  id?: string
}
