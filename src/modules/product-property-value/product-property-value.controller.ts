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
import { ProductPropertyValueService } from "./product-property-value.service"
import { CreateProductPropertyValueDto } from "./dto/create-product-property-value.dto"
import { UpdateProductPropertyValueDto } from "./dto/update-product-property-value.dto"

@ApiExcludeController()
@Controller("product-property-value")
export class ProductPropertyValueController {
  constructor(
    private readonly productPropertyValueService: ProductPropertyValueService
  ) {}

  @Post()
  create(@Body() createProductPropertyValueDto: CreateProductPropertyValueDto) {
    return this.productPropertyValueService.create(
      createProductPropertyValueDto
    )
  }

  @Get()
  findAll() {
    return this.productPropertyValueService.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.productPropertyValueService.findOne(+id)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateProductPropertyValueDto: UpdateProductPropertyValueDto
  ) {
    return this.productPropertyValueService.update(
      +id,
      updateProductPropertyValueDto
    )
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.productPropertyValueService.remove(+id)
  }
}
