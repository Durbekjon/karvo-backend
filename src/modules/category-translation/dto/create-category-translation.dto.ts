import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsOptional } from "class-validator"
import { generateMessage } from "src/utils/message-generator"
import { LangDto } from "src/modules/lang/dto/lang.dto"

export class CreateCategoryTranslationDto extends LangDto {
  @ApiProperty({
    example: "Elektronika",
    description: "Kategoriya nomi",
  })
  @IsNotEmpty(generateMessage("validation.translationRequired"))
  name: string
}
