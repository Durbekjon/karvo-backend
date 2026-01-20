import { Injectable } from "@nestjs/common"
import { CreateProductPropertyValueDto } from "./dto/create-product-property-value.dto"
import { UpdateProductPropertyValueDto } from "./dto/update-product-property-value.dto"

@Injectable()
export class ProductPropertyValueService {
  create(createProductPropertyValueDto: CreateProductPropertyValueDto) {
    return "This action adds a new productPropertyValue"
  }

  findAll() {
    return `This action returns all productPropertyValue`
  }

  findOne(id: number) {
    return `This action returns a #${id} productPropertyValue`
  }

  update(
    id: number,
    updateProductPropertyValueDto: UpdateProductPropertyValueDto
  ) {
    return `This action updates a #${id} productPropertyValue`
  }

  remove(id: number) {
    return `This action removes a #${id} productPropertyValue`
  }
}
