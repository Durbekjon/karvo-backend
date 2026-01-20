import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository, SelectQueryBuilder } from "typeorm"
import { News, NewsStatus } from "./entities/news.entity"
import { NewsTranslation } from "src/modules/news-translation/entities/news-translation.entity"
import { CreateNewsDto } from "./dto/create-news.dto"
import { UpdateNewsDto } from "./dto/update-news.dto"
import { TranslatableException } from "@/utils/exception"
import { Lang } from "src/types/Lang"
import { PaginationDto } from "src/common/dto/pagination.dto"
import { ImageDeletionService } from "src/common/services/image-deletion.service"

@Injectable()
export class NewsService {
  constructor(
    @InjectRepository(News)
    private newsRepository: Repository<News>,
    @InjectRepository(NewsTranslation)
    private newsTranslationRepository: Repository<NewsTranslation>,
    private readonly imageDeletionService: ImageDeletionService
  ) {}

  async create(createNewsDto: CreateNewsDto) {
    const news = this.newsRepository.create({
      imageUrl: createNewsDto.imageUrl,
      status: createNewsDto.status || NewsStatus.DRAFT,
      translations: createNewsDto.translations,
      createdAt: createNewsDto.scheduledAt || new Date(),
    })

    if (createNewsDto.status === NewsStatus.PUBLISHED) {
      news.publishedAt = new Date()
    }

    return await this.newsRepository.save(news)
  }

  async findAll(lang?: string, paginationDto?: PaginationDto) {
    const page = paginationDto?.page || 1
    const limit = paginationDto?.limit || 10
    const skip = (page - 1) * limit

    // ✅ FIXED: Use getManyAndCount() to apply same filters to both data and count queries
    const qb = this.newsRepository
      .createQueryBuilder("news")
      .leftJoinAndSelect("news.translations", "translations")
      .where("news.createdAt <= :currentDate", { currentDate: new Date() })
      .orderBy("news.createdAt", "DESC")
      .skip(skip)
      .take(limit)

    // ✅ Get both data and count with same filters applied
    const [news, total] = await qb.getManyAndCount()

    // Format the data based on language preference
    const formattedData = this.formatNewsData(news, lang)

    return { data: formattedData, total, page, limit }
  }

  // Helper method to format news data for response
  formatNewsData(news: News[], lang?: string) {
    return news.map((item) => {
      const baseData = {
        id: item.id,
        imageUrl: item.imageUrl,
        status: item.status,
        publishedAt: item.publishedAt,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }

      if (lang) {
        // Bitta tilda qaytarish
        return {
          ...baseData,
          title: item.translations.find((t) => t.lang === lang)?.title || "",
          description:
            item.translations.find((t) => t.lang === lang)?.description || "",
        }
      } else {
        // 3 ta tilda qaytarish
        return {
          ...baseData,
          translations: item.translations.map((t) => ({
            lang: t.lang,
            title: t.title,
            description: t.description,
          })),
        }
      }
    })
  }

  async findOne(id: string, lang?: string) {
    // ✅ FIXED: Eagerly load translations to avoid N+1 queries
    const news = await this.newsRepository.findOne({
      where: { id },
      relations: ["translations"],
    })

    if (!news) {
      throw new TranslatableException("news.notFound")
    }

    const baseData = {
      id: news.id,
      imageUrl: news.imageUrl,
      status: news.status,
      publishedAt: news.publishedAt,
      createdAt: news.createdAt,
      updatedAt: news.updatedAt,
    }

    if (lang) {
      // Bitta tilda qaytarish
      return {
        ...baseData,
        title: news.translations.find((t) => t.lang === lang)?.title || "",
        description:
          news.translations.find((t) => t.lang === lang)?.description || "",
      }
    } else {
      // 3 ta tilda qaytarish
      return {
        ...baseData,
        translations: news.translations.map((t) => ({
          lang: t.lang,
          title: t.title,
          description: t.description,
        })),
      }
    }
  }

  async update(id: string, updateNewsDto: UpdateNewsDto) {
    const news = await this.newsRepository.findOne({ where: { id } })

    if (!news) {
      throw new TranslatableException("news.notFound")
    }

    // Update basic fields
    if (updateNewsDto.imageUrl !== undefined) {
      news.imageUrl = updateNewsDto.imageUrl
    }

    if (updateNewsDto.status !== undefined) {
      news.status = updateNewsDto.status
      if (updateNewsDto.status === NewsStatus.PUBLISHED && !news.publishedAt) {
        news.publishedAt = new Date()
      }
    }

    // Save news first
    const savedNews = await this.newsRepository.save(news)

    // Update translations if provided
    if (updateNewsDto.translations) {
      // Delete existing translations
      await this.newsTranslationRepository.delete({ newsId: id })

      // Create new translations with proper newsId
      const newTranslations: NewsTranslation[] = []
      for (const translation of updateNewsDto.translations) {
        const newTranslation = this.newsTranslationRepository.create({
          lang: translation.lang,
          title: translation.title,
          description: translation.description,
          newsId: id,
        })
        newTranslations.push(newTranslation)
      }

      await this.newsTranslationRepository.save(newTranslations)
    }

    return savedNews
  }

  async remove(id: string) {
    const news = await this.newsRepository.findOne({ where: { id } })

    if (!news) {
      throw new TranslatableException("news.notFound")
    }

    // Delete images from ImageKit before removing the entity
    await this.imageDeletionService.deleteImagesForEntity(news, "News")

    await this.newsRepository.remove(news)
    return { message: "Yangilik muvaffaqiyatli o'chirildi" }
  }
}
