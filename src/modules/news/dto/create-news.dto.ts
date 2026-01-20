import { ApiProperty } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsUrl,
  ValidateNested,
  ArrayMinSize,
  IsDate,
} from "class-validator"
import { NewsStatus } from "../entities/news.entity"
import { CreateNewsTranslationDto } from "src/modules/news-translation/dto/create-news-translation.dto"
import { TranslationDtoFactory } from "src/common/dto/translation.dto"
import { generateMessage } from "src/utils/message-generator"

export class CreateNewsDto extends TranslationDtoFactory(
  CreateNewsTranslationDto
) {
  @ApiProperty({
    type: [CreateNewsTranslationDto],
    description: "3 ta til (uz, ru, en)",
    example: [
      {
        lang: "uz",
        title: "Yangilik sarlavhasi",
        description: "Yangilik tavsifi",
      },
      {
        lang: "ru",
        title: "Заголовок новости",
        description: "Описание новости",
      },
      {
        lang: "en",
        title: "News title",
        description: "News description",
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(3, generateMessage("validation.requireThreeLangs"))
  @ValidateNested({ each: true })
  @Type(() => CreateNewsTranslationDto)
  declare translations: CreateNewsTranslationDto[]

  @ApiProperty({
    description: "Rasm URL",
    required: false,
    example: "https://example.com/image.jpg",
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

  @ApiProperty({
    description: "Scheduled at",
    required: false,
  })
  @IsOptional()
  @IsDate()
  scheduledAt?: Date
}
