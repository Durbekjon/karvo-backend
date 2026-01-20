import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsOptional } from "class-validator"
import { LangDto } from "src/modules/lang/dto/lang.dto"
import { generateMessage } from "src/utils/message-generator"

export class CreateProductTranslationDto extends LangDto {
  @ApiProperty({ example: "iPhone 14 Pro" })
  @IsNotEmpty(generateMessage("validation.required"))
  title: string

  @ApiProperty({ example: "Latest Apple smartphone", required: false })
  @IsNotEmpty(generateMessage("validation.required"))
  description: string
}
