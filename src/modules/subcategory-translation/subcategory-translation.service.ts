import { Injectable } from "@nestjs/common"
import { CreateSubcategoryTranslationDto } from "./dto/create-subcategory-translation.dto"
import { UpdateSubcategoryTranslationDto } from "./dto/update-subcategory-translation.dto"

@Injectable()
export class SubcategoryTranslationService {
  create(createSubcategoryTranslationDto: CreateSubcategoryTranslationDto) {
    return "This action adds a new subcategoryTranslation"
  }

  findAll() {
    return `This action returns all subcategoryTranslation`
  }

  findOne(id: number) {
    return `This action returns a #${id} subcategoryTranslation`
  }

  update(
    id: number,
    updateSubcategoryTranslationDto: UpdateSubcategoryTranslationDto
  ) {
    return `This action updates a #${id} subcategoryTranslation`
  }

  remove(id: number) {
    return `This action removes a #${id} subcategoryTranslation`
  }
}
