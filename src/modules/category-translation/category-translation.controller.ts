import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from "@nestjs/common"
import { ApiExcludeController } from "@nestjs/swagger"
import { CategoryTranslationService } from "./category-translation.service"
import { CreateCategoryTranslationDto } from "./dto/create-category-translation.dto"
import { UpdateCategoryTranslationDto } from "./dto/update-category-translation.dto"

@ApiExcludeController()
@Controller("category-translation")
export class CategoryTranslationController {
  constructor(
    private readonly categoryTranslationService: CategoryTranslationService
  ) {}

  @Post()
  create(@Body() createCategoryTranslationDto: CreateCategoryTranslationDto) {
    return this.categoryTranslationService.create(createCategoryTranslationDto)
  }

  @Get()
  findAll() {
    return this.categoryTranslationService.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.categoryTranslationService.findOne(+id)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateCategoryTranslationDto: UpdateCategoryTranslationDto
  ) {
    return this.categoryTranslationService.update(
      +id,
      updateCategoryTranslationDto
    )
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.categoryTranslationService.remove(+id)
  }
}
