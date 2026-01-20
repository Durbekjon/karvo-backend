import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty } from "class-validator"
import { LangDto } from "src/modules/lang/dto/lang.dto"
import { generateMessage } from "src/utils/message-generator"

export class PropertyTranslationDto extends LangDto {
  @ApiProperty({ example: "Color" })
  @IsNotEmpty(generateMessage("validation.required"))
  name: string
}
