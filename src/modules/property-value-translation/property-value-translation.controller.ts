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
import { PropertyValueTranslationService } from "./property-value-translation.service"
import { CreatePropertyValueTranslationDto } from "./dto/create-property-value-translation.dto"
import { UpdatePropertyValueTranslationDto } from "./dto/update-property-value-translation.dto"

@ApiExcludeController()
@Controller("property-value-translation")
export class PropertyValueTranslationController {
  constructor(
    private readonly propertyValueTranslationService: PropertyValueTranslationService
  ) {}

  @Post()
  create(
    @Body() createPropertyValueTranslationDto: CreatePropertyValueTranslationDto
  ) {
    return this.propertyValueTranslationService.create(
      createPropertyValueTranslationDto
    )
  }

  @Get()
  findAll() {
    return this.propertyValueTranslationService.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.propertyValueTranslationService.findOne(+id)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updatePropertyValueTranslationDto: UpdatePropertyValueTranslationDto
  ) {
    return this.propertyValueTranslationService.update(
      +id,
      updatePropertyValueTranslationDto
    )
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.propertyValueTranslationService.remove(+id)
  }
}
