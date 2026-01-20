import { Injectable } from "@nestjs/common"
import { CreateLangDto } from "./dto/create-lang.dto"
import { UpdateLangDto } from "./dto/update-lang.dto"
import { Lang } from "./entities/lang.entity"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"

@Injectable()
export class LangService {
  constructor(@InjectRepository(Lang) private repo: Repository<Lang>) {}
  create(createLangDto: CreateLangDto) {
    const l = this.repo.create(createLangDto)
    return this.repo.save(l)
  }

  async findAll() {
    const data = await this.repo.find()
    return { data, total: data.length, page: 1, limit: 99 }
  }

  findOne(id: string) {
    return this.repo.findOne({
      where: { id },
    })
  }

  async update(id: string, updateLangDto: UpdateLangDto) {
    await this.repo.update(id, updateLangDto)
    return this.findOne(id)
  }

  remove(id: string) {
    return this.repo.delete(id)
  }
}
