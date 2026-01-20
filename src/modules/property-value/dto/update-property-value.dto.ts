import { ApiProperty, PartialType } from "@nestjs/swagger"
import { CreatePropertyValueDto } from "./create-property-value.dto"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { UpdatePropertyValueTranslationDto } from "src/modules/property-value-translation/dto/update-property-value-translation.dto"
import { IsOptional } from "class-validator"
const Translation = TranslationDtoFactory(UpdatePropertyValueTranslationDto)
export class UpdatePropertyValueDto extends Translation {
  @ApiProperty({ example: "uuid-property-value-id" })
  @IsOptional()
  id?: string
}
