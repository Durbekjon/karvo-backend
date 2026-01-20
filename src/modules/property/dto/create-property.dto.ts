import { ApiProperty } from "@nestjs/swagger"
import {
  IsUUID,
  IsEnum,
  IsNotEmpty,
  ValidateNested,
  IsOptional,
  IsArray,
} from "class-validator"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { CreatePropertyTranslationDto } from "src/modules/property-translation/dto/create-property-translation.dto"
import { PropertyInputType } from "../entities/property.entity"
import { ObjectWithId } from "src/types/IdInterface"
import { generateMessage } from "src/utils/message-generator"
import { CreatePropertyValueDto } from "src/modules/property-value/dto/create-property-value.dto"
import { Type } from "class-transformer"
import { UpdatePropertyValueDto } from "src/modules/property-value/dto/update-property-value.dto"

const BaseTranslation = TranslationDtoFactory(CreatePropertyTranslationDto)
export class CreatePropertyDto extends BaseTranslation {
  @ApiProperty({
    type: () => ObjectWithId,
    description: "Subcategory object with ID",
    example: { id: "uuid-subcategory-id" },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ObjectWithId)
  subcategory?: ObjectWithId

  @ApiProperty({ enum: PropertyInputType })
  @IsEnum(PropertyInputType)
  inputType: PropertyInputType

  @ApiProperty({
    type: [CreatePropertyValueDto],
    required: false,
    description: "Property values (optional)",
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePropertyValueDto)
  values?: CreatePropertyValueDto[] | UpdatePropertyValueDto[]
}
