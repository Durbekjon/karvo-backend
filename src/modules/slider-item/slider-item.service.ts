import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { SliderItem } from "./entities/slider-item.entity"
import { CreateSliderItemDto } from "./dto/create-slider-item.dto"
import { UpdateSliderItemDto } from "./dto/update-slider-item.dto"
import { Product } from "src/modules/product/entities/product.entity"
import { ImageDeletionService } from "src/common/services/image-deletion.service"

@Injectable()
export class SliderItemService {
  constructor(
    @InjectRepository(SliderItem)
    private readonly repo: Repository<SliderItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly imageDeletionService: ImageDeletionService
  ) {}

  async create(dto: CreateSliderItemDto) {
    const item = new SliderItem()
    Object.assign(item, dto)

    if (dto.productId) {
      const product = await this.productRepo.findOneBy({ id: dto.productId })
      item.product = product ?? null // Majburiy emas, mavjud bo‘lmasa null
    }

    item.sortOrder = await this.repo.count()
    return this.repo.save(item)
  }

  async findAll() {
    return this.repo.find({
      order: { sortOrder: "ASC" },
      relations: ["product"],
    })
  }

  async findOne(id: string) {
    const item = await this.repo.findOne({
      where: { id },
      relations: ["product"],
    })
    if (!item) throw new NotFoundException("Slider item not found")
    return item
  }

  async update(id: string, dto: UpdateSliderItemDto) {
    const item = await this.repo.findOneBy({ id })
    if (!item) throw new NotFoundException("Slider item not found")

    if (dto.productId) {
      const product = await this.productRepo.findOneBy({ id: dto.productId })
      item.product = product ?? null
    }

    Object.assign(item, dto)
    return this.repo.save(item)
  }

  async remove(id: string) {
    const item = await this.repo.findOneBy({ id })
    if (!item) throw new NotFoundException("Slider item not found")

    // Delete images from ImageKit before removing the entity
    await this.imageDeletionService.deleteImagesForEntity(item, "SliderItem")

    return this.repo.remove(item)
  }

  async reorder(ids: string[]) {
    for (let i = 0; i < ids.length; i++) {
      await this.repo.update(ids[i], { sortOrder: i })
    }
    return { success: true }
  }
}
