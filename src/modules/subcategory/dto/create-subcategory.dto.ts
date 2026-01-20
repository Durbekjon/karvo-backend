import { ApiProperty } from "@nestjs/swagger"
import { CreateSubcategoryTranslationDto } from "src/modules/subcategory-translation/dto/create-subcategory-translation.dto"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { ObjectWithId } from "src/types/IdInterface"
import { IsNotEmpty } from "class-validator"
import { generateMessage } from "src/utils/message-generator"
const Translation = TranslationDtoFactory(CreateSubcategoryTranslationDto)
export class CreateSubcategoryDto extends Translation {
  @ApiProperty({
    description: "Kategoriya ID",
    example: { id: "" },
  })
  @IsNotEmpty({ message: "Category is required" })
  category: ObjectWithId
}
