import { Injectable } from "@nestjs/common"
import { CreatePropertyValueTranslationDto } from "./dto/create-property-value-translation.dto"
import { UpdatePropertyValueTranslationDto } from "./dto/update-property-value-translation.dto"

@Injectable()
export class PropertyValueTranslationService {
  create(createPropertyValueTranslationDto: CreatePropertyValueTranslationDto) {
    return "This action adds a new propertyValueTranslation"
  }

  findAll() {
    return `This action returns all propertyValueTranslation`
  }

  findOne(id: number) {
    return `This action returns a #${id} propertyValueTranslation`
  }

  update(
    id: number,
    updatePropertyValueTranslationDto: UpdatePropertyValueTranslationDto
  ) {
    return `This action updates a #${id} propertyValueTranslation`
  }

  remove(id: number) {
    return `This action removes a #${id} propertyValueTranslation`
  }
}
