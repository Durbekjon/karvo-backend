import { ApiProperty } from "@nestjs/swagger"
import { IsUUID, IsEnum } from "class-validator"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { PropertyValueTranslationDto } from "src/modules/property-value-translation/dto/property-value-translation.dto"
import { PropertyInputType } from "../entities/property.entity"
import { PropertyTranslationDto } from "src/modules/property-translation/dto/property-translation.dto"

const BaseTranslation = TranslationDtoFactory<PropertyTranslationDto>(
  PropertyTranslationDto
)
export class PropertyDto extends BaseTranslation {
  @ApiProperty({ example: "uuid-property-123" })
  @IsUUID()
  id: string

  @ApiProperty({ enum: PropertyInputType })
  @IsEnum(PropertyInputType)
  inputType: PropertyInputType
}
