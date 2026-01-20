import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from "@nestjs/common"
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from "@nestjs/swagger"
import { PropertyValueService } from "./property-value.service"
import { CreatePropertyValueDto } from "./dto/create-property-value.dto"
import { UpdatePropertyValueDto } from "./dto/update-property-value.dto"
import {
  PropertyValueListResponseDto,
  PropertyValueSingleLangListResponseDto,
} from "./dto/property-value-response.dto"

@ApiTags("Property Values")
@Controller("property-value")
export class PropertyValueController {
  constructor(private readonly propertyValueService: PropertyValueService) {}

  @Post()
  @ApiOperation({
    summary: "Property value yaratish",
    description: "Yangi property value yaratish (3 tilda ma'lumot bilan)",
  })
  create(@Body() createPropertyValueDto: CreatePropertyValueDto) {
    return this.propertyValueService.create(createPropertyValueDto)
  }

  @Get()
  @ApiOperation({
    summary: "Property value'lar ro'yxati",
    description:
      "Barcha property value'lar ro'yxati (lang parametri bo'yicha 1 yoki 3 tilda)",
  })
  @ApiQuery({
    name: "lang",
    required: false,
    description: "Til (uz, ru, en) - agar berilmasa 3 ta tilda qaytaradi",
    example: "uz",
  })
  @ApiResponse({
    status: 200,
    description:
      "Property value'lar ro'yxati (3 tilda format - lang parametri berilmagan)",
    type: PropertyValueListResponseDto,
  })
  @ApiResponse({
    status: 200,
    description:
      "Property value'lar ro'yxati (bitta tilda format - lang parametri berilgan)",
    type: PropertyValueSingleLangListResponseDto,
  })
  findAll(@Query("lang") lang?: string) {
    return this.propertyValueService.findAll(lang)
  }

  @Get(":id")
  @ApiOperation({
    summary: "Property value olish",
    description: "ID bo'yicha property value olish",
  })
  findOne(@Param("id") id: string) {
    return this.propertyValueService.findOne(id)
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Property value yangilash",
    description: "ID bo'yicha property value yangilash",
  })
  update(
    @Param("id") id: string,
    @Body() updatePropertyValueDto: UpdatePropertyValueDto
  ) {
    return this.propertyValueService.update(id, updatePropertyValueDto)
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Property value o'chirish",
    description: "ID bo'yicha property value o'chirish",
  })
  remove(@Param("id") id: string) {
    return this.propertyValueService.remove(id)
  }
}
