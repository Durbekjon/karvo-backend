import { IsEnum, IsNotEmpty, IsOptional } from "class-validator"
import { generateMessage } from "src/utils/message-generator"
import { ApiProperty } from "@nestjs/swagger"
import { Lang } from "src/types/Lang"

export class LangDto {
  @IsNotEmpty(generateMessage("validation.required"))
  @ApiProperty({ example: "uz" })
  @IsEnum(Lang, generateMessage("validation.required"))
  lang: Lang

  @ApiProperty()
  @IsOptional()
  id?: string
}
