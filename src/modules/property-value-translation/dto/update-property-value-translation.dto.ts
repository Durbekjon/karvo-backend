import { ApiProperty, PartialType } from "@nestjs/swagger"
import { CreatePropertyValueTranslationDto } from "./create-property-value-translation.dto"
import { IsOptional } from "class-validator"

export class UpdatePropertyValueTranslationDto extends PartialType(
  CreatePropertyValueTranslationDto
) {
  @IsOptional()
  @ApiProperty({ example: "uuid-property-value-translation-id" })
  id?: string
}
