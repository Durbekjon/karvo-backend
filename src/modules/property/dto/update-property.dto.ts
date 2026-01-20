import { ApiProperty, PartialType } from "@nestjs/swagger"
import { CreatePropertyDto } from "./create-property.dto"
import { Type } from "class-transformer"
import { IsOptional, ValidateNested, IsEnum, IsArray } from "class-validator"
import { CreatePropertyValueDto } from "src/modules/property-value/dto/create-property-value.dto"
import { UpdatePropertyValueDto } from "src/modules/property-value/dto/update-property-value.dto"
import { ObjectWithId } from "src/types/IdInterface"
import { PropertyInputType } from "../entities/property.entity"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { CreatePropertyTranslationDto } from "src/modules/property-translation/dto/create-property-translation.dto"
import { UpdatePropertyTranslationDto } from "src/modules/property-translation/dto/update-property-translation.dto"

const BaseTranslation = TranslationDtoFactory(UpdatePropertyTranslationDto)
export class UpdatePropertyDto extends BaseTranslation {
  @ApiProperty({ example: "uuid-property-value-id" })
  @IsOptional()
  id?: string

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
  @ApiProperty({ example: true })
  deleted: boolean

  @ApiProperty({
    type: [UpdatePropertyValueDto],
    required: false,
    description: "Property values (optional)",
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdatePropertyValueDto)
  values?: UpdatePropertyValueDto[]
}
