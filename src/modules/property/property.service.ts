import { Injectable } from "@nestjs/common"
import { CreatePropertyDto } from "./dto/create-property.dto"
import { UpdatePropertyDto } from "./dto/update-property.dto"
import { Repository } from "typeorm"
import { Property } from "./entities/property.entity"
import { InjectRepository } from "@nestjs/typeorm"

@Injectable()
export class PropertyService {
  constructor(@InjectRepository(Property) private repo: Repository<Property>) {}

  create(createPropertyDto: CreatePropertyDto) {
    return this.repo.save(createPropertyDto)
  }

  findAll() {
    return this.repo.find()
  }

  findOne(id: string) {
    return this.repo.findOne({ where: { id } })
  }

  update(id: string, updatePropertyDto: UpdatePropertyDto) {
    const property = {
      id,
      ...updatePropertyDto,
    }

    return this.repo.save(property)
  }

  remove(id: string) {
    return this.update(id, { deleted: true } as UpdatePropertyDto)
  }
}
