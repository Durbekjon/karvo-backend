import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsUrl,
  ValidateNested,
  ArrayMinSize,
} from "class-validator"
import { NewsStatus } from "../entities/news.entity"
import { CreateNewsTranslationDto } from "src/modules/news-translation/dto/create-news-translation.dto"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { generateMessage } from "src/utils/message-generator"

export class UpdateNewsDto {
  @ApiProperty({
    type: [CreateNewsTranslationDto],
    description: "3 ta til (uz, ru, en)",
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(3, generateMessage("validation.requireThreeLangs"))
  @ValidateNested({ each: true })
  @Type(() => CreateNewsTranslationDto)
  translations?: CreateNewsTranslationDto[]

  @ApiProperty({
    description: "Rasm URL",
    required: false,
  })
  @IsOptional()
  @IsUrl({}, generateMessage("validation.url"))
  imageUrl?: string

  @ApiProperty({
    enum: NewsStatus,
    description: "Status (DRAFT/PUBLISHED)",
    required: false,
  })
  @IsOptional()
  @IsEnum(NewsStatus, generateMessage("validation.enum"))
  status?: NewsStatus
}
