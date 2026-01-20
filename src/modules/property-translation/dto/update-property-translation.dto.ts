import { ApiProperty, PartialType } from "@nestjs/swagger"
import { CreatePropertyTranslationDto } from "./create-property-translation.dto"
import { IsOptional } from "class-validator"

export class UpdatePropertyTranslationDto extends PartialType(
  CreatePropertyTranslationDto
) {
  @ApiProperty({ example: "uuid-property-value-id" })
  @IsOptional()
  id?: string
}
