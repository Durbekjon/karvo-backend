import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty } from "class-validator"
import { LangDto } from "src/modules/lang/dto/lang.dto"
import { generateMessage } from "src/utils/message-generator"

export class CreatePropertyValueTranslationDto extends LangDto {
  @ApiProperty({ example: "Qizil" })
  @IsNotEmpty(generateMessage("validation.required"))
  value: string
}
