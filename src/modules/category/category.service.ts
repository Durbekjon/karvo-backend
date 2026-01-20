import { Injectable, Inject } from "@nestjs/common"
import { CreateCategoryDto } from "./dto/create-category.dto"
import { UpdateCategoryDto } from "./dto/update-category.dto"
import { InjectRepository } from "@nestjs/typeorm"
import { Category } from "./entities/category.entity"
import { Repository } from "typeorm"
import { Lang } from "src/types/Lang"
import { TranslatableException } from "@/utils/exception"
import { CACHE_SERVICE, ICacheService } from "@common/cache/cache.module"
import * as crypto from "crypto"

@Injectable()
export class CategoryService {
  private readonly CACHE_TTL = 300 // 5 minutes - categories change rarely
  private readonly CACHE_PREFIX = "category:list:"

  constructor(
    @InjectRepository(Category) private repo: Repository<Category>,
    @Inject(CACHE_SERVICE) private readonly cacheService: ICacheService
  ) {}

  private generateCacheKey(lang?: string, page?: number, limit?: number): string {
    const params = {
      lang: lang || "all",
      page: page || 1,
      limit: limit || 10,
    }
    const keyString = JSON.stringify(params)
    const hash = crypto.createHash("md5").update(keyString).digest("hex")
    return `${this.CACHE_PREFIX}${hash}`
  }

  async create(createCategoryDto: CreateCategoryDto) {
    const category = this.repo.create(createCategoryDto)
    const savedCategory = await this.repo.save(category)

    // Yaratilgan kategoriyani to'liq ma'lumotlar bilan qaytaraman
    return this.findOne(savedCategory.id)
  }

  async findAll(lang?: string, page = 1, limit = 10) {
    // Check cache first
    const cacheKey = this.generateCacheKey(lang, page, limit)
    const cached = await this.cacheService.get<any>(cacheKey)
    if (cached) {
      return cached
    }

    const queryBuilder = this.repo
      .createQueryBuilder("category")
      .leftJoinAndSelect("category.translations", "translations")
      .leftJoinAndSelect("category.subcategories", "subcategories")
      .leftJoinAndSelect("subcategories.translations", "subTrans")
      .skip((page - 1) * limit)
      .take(limit)

    const [categories, total] = await queryBuilder.getManyAndCount()

    const data = categories.map((category) => {
      // Lang parametri mavjud va valid bo'lsa bitta tilda qaytarish
      const isValidLang =
        lang &&
        lang !== "undefined" &&
        lang.trim() !== "" &&
        ["en", "ru", "uz"].includes(lang)

      if (isValidLang) {
        // Bitta tilda qaytarish
        const translation =
          category.translations?.find((t) => t.lang === lang) ||
          category.translations?.find((t) => t.lang === "uz") ||
          category.translations?.[0]
        return {
          id: category.id,
          iconUrl: category.iconUrl,
          name: translation?.name || "",
          subcategories:
            category.subcategories?.map((sub) => {
              const subTranslation =
                sub.translations?.find((t) => t.lang === lang) ||
                sub.translations?.find((t) => t.lang === "uz") ||
                sub.translations?.[0]
              return {
                id: sub.id,
                name: subTranslation?.name || "",
              }
            }) || [],
        } as any
      } else {
        // 3 ta tilda qaytarish - har doim translations qaytarish
        const cleanCategory = {
          id: category.id,
          iconUrl: category.iconUrl,
          translations:
            category.translations?.map((t) => ({
              lang: t.lang,
              name: t.name,
            })) || [],
          subcategories:
            category.subcategories?.map((sub) => ({
              id: sub.id,
              translations:
                sub.translations?.map((t) => ({
                  lang: t.lang,
                  name: t.name,
                })) || [],
            })) || [],
        }
        return cleanCategory
      }
    })

    return {
      success: true,
      data,
      total,
      page,
      limit,
    }
  }
  async findForMobile(lang?: string, page = 1, limit = 10) {
    const queryBuilder = this.repo
      .createQueryBuilder("category")
      .leftJoinAndSelect("category.translations", "translations")
      .leftJoinAndSelect("category.subcategories", "subcategories")
      .leftJoinAndSelect("subcategories.translations", "subTrans")
      .skip((page - 1) * limit)
      .take(limit)

    const [data, total] = await queryBuilder.getManyAndCount()

    return {
      success: true,
      data,
      total,
      page,
      limit,
    }
  }
  async findOne(id: string, lang?: string) {
    const queryBuilder = this.repo
      .createQueryBuilder("category")
      .where("category.id = :id", { id })
      .leftJoinAndSelect("category.translations", "translations")
      .leftJoinAndSelect("category.subcategories", "subcategories")
      .leftJoinAndSelect("subcategories.translations", "subcategoryTranslation")

    const category = await queryBuilder.getOne()

    if (!category) {
      throw new TranslatableException("category.notFound")
    }

    if (lang) {
      // Bitta tilda qaytarish
      const translation = category.translations.find((t) => t.lang === lang)
      return {
        success: true,
        data: {
          id: category.id,
          iconUrl: category.iconUrl,
          name: translation?.name || "",
          subcategories: category.subcategories.map((sub) => {
            const subTranslation = sub.translations.find((t) => t.lang === lang)
            return {
              id: sub.id,
              name: subTranslation?.name || "",
            }
          }),
        },
      }
    } else {
      // 3 ta tilda qaytarish
      return {
        success: true,
        data: {
          id: category.id,
          iconUrl: category.iconUrl,
          translations: category.translations.map((t) => ({
            lang: t.lang,
            name: t.name,
          })),
          subcategories: category.subcategories.map((sub) => ({
            id: sub.id,
            translations: sub.translations.map((t) => ({
              lang: t.lang,
              name: t.name,
            })),
          })),
        },
      }
    }
  }

  async update(id: string, dto: UpdateCategoryDto) {
    // Avval kategoriya mavjudligini tekshiraman
    const existingCategory = await this.repo.findOne({
      where: { id },
      relations: ["translations"],
    })

    if (!existingCategory) {
      throw new TranslatableException("category.notFound")
    }

    // Ma'lumotlarni yangilayman
    await this.repo.save({ ...dto, id })

    // Invalidate cache
    await this.cacheService.delPrefix(this.CACHE_PREFIX)

    // Yangilangan kategoriyani to'liq ma'lumotlar bilan qaytaraman
    return this.findOne(id)
  }

  async remove(id: string) {
    // Avval kategoriya mavjudligini tekshiraman
    const existingCategory = await this.repo.findOne({ where: { id } })

    if (!existingCategory) {
      throw new TranslatableException("category.notFound")
    }

    await this.repo.delete(id)

    // Invalidate cache
    await this.cacheService.delPrefix(this.CACHE_PREFIX)

    return {
      success: true,
      message: "Kategoriya muvaffaqiyatli o'chirildi",
    }
  }
}
