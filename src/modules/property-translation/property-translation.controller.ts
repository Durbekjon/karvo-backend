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
import { PropertyTranslationService } from "./property-translation.service"
import { CreatePropertyTranslationDto } from "./dto/create-property-translation.dto"
import { UpdatePropertyTranslationDto } from "./dto/update-property-translation.dto"

@ApiExcludeController()
@Controller("property-translation")
export class PropertyTranslationController {
  constructor(
    private readonly propertyTranslationService: PropertyTranslationService
  ) {}

  @Post()
  create(@Body() createPropertyTranslationDto: CreatePropertyTranslationDto) {
    return this.propertyTranslationService.create(createPropertyTranslationDto)
  }

  @Get()
  findAll() {
    return this.propertyTranslationService.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.propertyTranslationService.findOne(+id)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updatePropertyTranslationDto: UpdatePropertyTranslationDto
  ) {
    return this.propertyTranslationService.update(
      +id,
      updatePropertyTranslationDto
    )
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.propertyTranslationService.remove(+id)
  }
}
