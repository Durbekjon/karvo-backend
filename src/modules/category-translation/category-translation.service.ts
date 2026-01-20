import { Injectable } from "@nestjs/common"
import { CreateCategoryTranslationDto } from "./dto/create-category-translation.dto"
import { UpdateCategoryTranslationDto } from "./dto/update-category-translation.dto"
import { CategoryTranslation } from "./entities/category-translation.entity"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"

@Injectable()
export class CategoryTranslationService {
  // constructor(
  //   @InjectRepository(CategoryTranslation)
  //   private repo: Repository<CategoryTranslation>
  // ) {}

  create(createCategoryTranslationDto: CreateCategoryTranslationDto) {
    // this.repo.create(createCategoryTranslationDto)
    return null
  }

  findAll() {
    return `This action returns all categoryTranslation`
  }

  findOne(id: number) {
    return `This action returns a #${id} categoryTranslation`
  }

  update(
    id: number,
    updateCategoryTranslationDto: UpdateCategoryTranslationDto
  ) {
    return `This action updates a #${id} categoryTranslation`
  }

  remove(id: number) {
    return `This action removes a #${id} categoryTranslation`
  }
}
