import { Injectable } from "@nestjs/common"
import { CreatePropertyTranslationDto } from "./dto/create-property-translation.dto"
import { UpdatePropertyTranslationDto } from "./dto/update-property-translation.dto"

@Injectable()
export class PropertyTranslationService {
  create(createPropertyTranslationDto: CreatePropertyTranslationDto) {
    return "This action adds a new propertyTranslation"
  }

  findAll() {
    return `This action returns all propertyTranslation`
  }

  findOne(id: number) {
    return `This action returns a #${id} propertyTranslation`
  }

  update(
    id: number,
    updatePropertyTranslationDto: UpdatePropertyTranslationDto
  ) {
    return `This action updates a #${id} propertyTranslation`
  }

  remove(id: number) {
    return `This action removes a #${id} propertyTranslation`
  }
}
