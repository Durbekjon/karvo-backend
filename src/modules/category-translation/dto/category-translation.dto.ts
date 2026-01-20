import { IsUUID } from "class-validator"
import { ApiProperty } from "@nestjs/swagger"
import { CreateCategoryTranslationDto } from "./create-category-translation.dto"

export class CategoryTranslationDto extends CreateCategoryTranslationDto {}
