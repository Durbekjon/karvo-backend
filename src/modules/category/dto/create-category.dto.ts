import { CreateCategoryTranslationDto } from "@modules/category-translation/dto/create-category-translation.dto"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { ApiProperty } from "@nestjs/swagger"
import {
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from "class-validator"
import { Type } from "class-transformer"
import { CreateSubcategoryDto } from "src/modules/subcategory/dto/create-subcategory.dto"
import { UpdateSubcategoryDto } from "src/modules/subcategory/dto/update-subcategory.dto"

const TranslationDTO = TranslationDtoFactory(CreateCategoryTranslationDto)
export class CreateCategoryDto extends TranslationDTO {
  @ApiProperty({
    required: false,
    example: "https://example.com/icon.png",
    description: "Kategoriya ikonkasi URL'i (majburiy emas)",
  })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: "iconUrl must be a valid URL" })
  iconUrl?: string

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSubcategoryDto)
  subcategories?: CreateSubcategoryDto[] | UpdateSubcategoryDto[]
}
