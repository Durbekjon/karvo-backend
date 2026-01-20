import { LangDto } from "src/modules/lang/dto/lang.dto"
import { IsNotEmpty, IsString } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"
import { generateMessage } from "src/utils/message-generator"

export class CreateSubcategoryTranslationDto extends LangDto {
  @ApiProperty({
    example: "Smartfonlar",
    description: "Subkategoriya nomi",
  })
  @IsNotEmpty(generateMessage("validation.translationRequired"))
  name: string
}
