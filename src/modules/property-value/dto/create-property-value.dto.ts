import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  ValidateNested,
} from "class-validator"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { CreatePropertyValueTranslationDto } from "src/modules/property-value-translation/dto/create-property-value-translation.dto"
import { ObjectWithId } from "src/types/IdInterface"
import { generateMessage } from "src/utils/message-generator"

const BaseTranslation =
  TranslationDtoFactory<CreatePropertyValueTranslationDto>(
    CreatePropertyValueTranslationDto
  )
export class CreatePropertyValueDto extends BaseTranslation {
  @ApiProperty({
    example: { id: "uuid-property-id" },
    description: "Property object with ID",
  })
  @IsOptional()
  @IsNotEmpty({ message: "Property is required" })
  @IsObject({ message: "Property must be an object" })
  property: ObjectWithId
}
