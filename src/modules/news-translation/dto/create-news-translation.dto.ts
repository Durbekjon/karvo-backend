import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsString } from "class-validator"
import { LangDto } from "src/modules/lang/dto/lang.dto"
import { generateMessage } from "src/utils/message-generator"

export class CreateNewsTranslationDto extends LangDto {
  @ApiProperty({
    description: "Sarlavha",
  })
  @IsNotEmpty(generateMessage("validation.required"))
  @IsString(generateMessage("validation.string"))
  title: string

  @ApiProperty({
    description: "Tavsif",
  })
  @IsNotEmpty(generateMessage("validation.required"))
  @IsString(generateMessage("validation.string"))
  description: string
}
