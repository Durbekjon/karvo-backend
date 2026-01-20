import { ApiProperty } from "@nestjs/swagger"
import { IsUUID, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { PropertyValueTranslationDto } from "src/modules/property-value-translation/dto/property-value-translation.dto"
import { PropertyDto } from "src/modules/property/dto/property.dto"
const BaseTranslation = TranslationDtoFactory<PropertyValueTranslationDto>(
  PropertyValueTranslationDto
)

export class PropertyValueDto extends BaseTranslation {
  @ApiProperty({ example: "uuid-propval-111" })
  @IsUUID()
  id: string

  @ApiProperty({ type: () => PropertyDto })
  @ValidateNested()
  @Type(() => PropertyDto)
  property: PropertyDto
}
