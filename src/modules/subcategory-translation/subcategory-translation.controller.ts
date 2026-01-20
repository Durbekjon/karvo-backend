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
import { SubcategoryTranslationService } from "./subcategory-translation.service"
import { CreateSubcategoryTranslationDto } from "./dto/create-subcategory-translation.dto"
import { UpdateSubcategoryTranslationDto } from "./dto/update-subcategory-translation.dto"

@ApiExcludeController()
@Controller("subcategory-translation")
export class SubcategoryTranslationController {
  constructor(
    private readonly subcategoryTranslationService: SubcategoryTranslationService
  ) {}

  @Post()
  create(
    @Body() createSubcategoryTranslationDto: CreateSubcategoryTranslationDto
  ) {
    return this.subcategoryTranslationService.create(
      createSubcategoryTranslationDto
    )
  }

  @Get()
  findAll() {
    return this.subcategoryTranslationService.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.subcategoryTranslationService.findOne(+id)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateSubcategoryTranslationDto: UpdateSubcategoryTranslationDto
  ) {
    return this.subcategoryTranslationService.update(
      +id,
      updateSubcategoryTranslationDto
    )
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.subcategoryTranslationService.remove(+id)
  }
}
