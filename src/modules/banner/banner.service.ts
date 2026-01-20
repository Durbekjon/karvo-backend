// src/banner/banner.service.ts
import { Injectable, Inject } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Banner } from "./entities/banner.entity"
import { CreateBannerDto } from "./dto/create-banner.dto"
import { UpdateBannerDto } from "./dto/update-banner.dto"
import { BannerQueryDto } from "./dto/banner-query.dto"
import { TranslatableException } from "@/utils/exception"
import { ImageDeletionService } from "src/common/services/image-deletion.service"
import { CACHE_SERVICE, ICacheService } from "@common/cache/cache.module"
import * as crypto from "crypto"

@Injectable()
export class BannerService {
  // Keep list caches slightly longer than a single request burst
  private readonly CACHE_TTL_LIST = 300 // 5 minutes
  private readonly CACHE_TTL_DETAIL = 300 // 5 minutes
  private readonly CACHE_PREFIX_LIST = "banner:list:"
  private readonly CACHE_PREFIX_DETAIL = "banner:detail:"

  constructor(
    @InjectRepository(Banner)
    private readonly bannerRepository: Repository<Banner>,
    private readonly imageDeletionService: ImageDeletionService,
    @Inject(CACHE_SERVICE) private readonly cacheService: ICacheService
  ) {}

  private generateListCacheKey(
    page?: number,
    limit?: number,
    isActive?: boolean
  ): string {
    const params = {
      page: page || 1,
      limit: limit || 10,
      isActive: isActive !== undefined ? isActive : null,
    }
    const keyString = JSON.stringify(params)
    const hash = crypto.createHash("md5").update(keyString).digest("hex")
    return `${this.CACHE_PREFIX_LIST}${hash}`
  }

  private generateDetailCacheKey(id: string): string {
    return `${this.CACHE_PREFIX_DETAIL}${id}`
  }

  async create(dto: CreateBannerDto): Promise<Banner> {
    // sortOrder kelmasa -> mavjud maksimal sortOrder + 1
    if (dto.sortOrder === undefined) {
      const raw = await this.bannerRepository
        .createQueryBuilder("b")
        .select("COALESCE(MAX(b.sortOrder), 0)", "max")
        .getRawOne<{ max?: string | number }>()
      const maxSort = Number(raw?.max ?? 0)
      dto.sortOrder = maxSort + 1
    }
    const banner = this.bannerRepository.create(dto)
    const saved = await this.bannerRepository.save(banner)

    // Invalidate caches (list + detail)
    await this.cacheService.delPrefix(this.CACHE_PREFIX_LIST)
    await this.cacheService.delPrefix(this.CACHE_PREFIX_DETAIL)

    return saved
  }

  async findAll(query: BannerQueryDto) {
    const { page = 1, limit = 10, isActive } = query
    const skip = (page - 1) * limit

    // Check cache first
    const cacheKey = this.generateListCacheKey(page, limit, isActive)
    const cached = await this.cacheService.get<any>(cacheKey)
    if (cached) {
      return cached
    }

    const qb = this.bannerRepository
      .createQueryBuilder("banner")
      .orderBy("banner.sortOrder", "ASC")
      .addOrderBy("banner.createdAt", "DESC")

    if (isActive !== undefined) {
      qb.andWhere("banner.isActive = :isActive", { isActive })
    }

    const [rows, total] = await qb.skip(skip).take(limit).getManyAndCount()

    const result = {
      data: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }

    // Cache the result
    await this.cacheService.set(cacheKey, result, this.CACHE_TTL_LIST)

    return result
  }

  async findOne(id: string): Promise<Banner> {
    // Try cache first
    const cacheKey = this.generateDetailCacheKey(id)
    const cached = await this.cacheService.get<Banner>(cacheKey)
    if (cached) return cached

    const banner = await this.bannerRepository.findOne({ where: { id } })
    if (!banner) throw new TranslatableException("error.notFound", null, 404)

    await this.cacheService.set(cacheKey, banner, this.CACHE_TTL_DETAIL)
    return banner
  }

  async update(id: string, dto: UpdateBannerDto): Promise<Banner> {
    const banner = await this.findOne(id)
    Object.assign(banner, dto)
    const updated = await this.bannerRepository.save(banner)

    // Invalidate caches (list + detail)
    await this.cacheService.delPrefix(this.CACHE_PREFIX_LIST)
    await this.cacheService.delPrefix(this.CACHE_PREFIX_DETAIL)

    return updated
  }

  async remove(id: string): Promise<void> {
    const banner = await this.findOne(id)

    // Delete images from ImageKit before removing the entity
    await this.imageDeletionService.deleteImagesForEntity(banner, "Banner")

    await this.bannerRepository.remove(banner)

    // Invalidate caches (list + detail)
    await this.cacheService.delPrefix(this.CACHE_PREFIX_LIST)
    await this.cacheService.delPrefix(this.CACHE_PREFIX_DETAIL)
  }
}
