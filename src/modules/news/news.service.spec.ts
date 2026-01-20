import { Test, TestingModule } from "@nestjs/testing"
import { getRepositoryToken } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { NewsService } from "./news.service"
import { News, NewsStatus } from "./entities/news.entity"
import { NewsTranslation } from "../news-translation/entities/news-translation.entity"
import { TranslatableException } from "../utils/exception"
import { Lang } from "../types/Lang"

describe("NewsService", () => {
  let service: NewsService
  let newsRepository: Repository<News>
  let newsTranslationRepository: Repository<NewsTranslation>

  const mockNews = {
    id: "test-id",
    imageUrl: "https://example.com/image.jpg",
    status: NewsStatus.PUBLISHED,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    translations: [
      {
        id: "trans-1",
        lang: Lang.uz,
        title: "Test yangilik",
        description: "Test tavsif",
        newsId: "test-id",
      },
      {
        id: "trans-2",
        lang: Lang.ru,
        title: "Тестовая новость",
        description: "Тестовое описание",
        newsId: "test-id",
      },
      {
        id: "trans-3",
        lang: Lang.en,
        title: "Test news",
        description: "Test description",
        newsId: "test-id",
      },
    ],
  }

  const mockNewsRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  }

  const mockNewsTranslationRepository = {
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NewsService,
        {
          provide: getRepositoryToken(News),
          useValue: mockNewsRepository,
        },
        {
          provide: getRepositoryToken(NewsTranslation),
          useValue: mockNewsTranslationRepository,
        },
      ],
    }).compile()

    service = module.get<NewsService>(NewsService)
    newsRepository = module.get<Repository<News>>(getRepositoryToken(News))
    newsTranslationRepository = module.get<Repository<NewsTranslation>>(
      getRepositoryToken(NewsTranslation)
    )
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe("create", () => {
    it("should create news with DRAFT status", async () => {
      const createNewsDto = {
        imageUrl: "https://example.com/image.jpg",
        translations: [
          { lang: Lang.uz, title: "Test", description: "Test desc" },
          { lang: Lang.ru, title: "Тест", description: "Тест описание" },
          { lang: Lang.en, title: "Test", description: "Test description" },
        ],
      }

      mockNewsRepository.create.mockReturnValue(mockNews)
      mockNewsRepository.save.mockResolvedValue(mockNews)

      const result = await service.create(createNewsDto)

      expect(mockNewsRepository.create).toHaveBeenCalledWith({
        imageUrl: createNewsDto.imageUrl,
        status: NewsStatus.DRAFT,
        translations: createNewsDto.translations,
      })
      expect(mockNewsRepository.save).toHaveBeenCalled()
      expect(result).toEqual(mockNews)
    })

    it("should create news with PUBLISHED status and set publishedAt", async () => {
      const createNewsDto = {
        imageUrl: "https://example.com/image.jpg",
        status: NewsStatus.PUBLISHED,
        translations: [
          { lang: Lang.uz, title: "Test", description: "Test desc" },
          { lang: Lang.ru, title: "Тест", description: "Тест описание" },
          { lang: Lang.en, title: "Test", description: "Test description" },
        ],
      }

      const newsWithPublishedAt = { ...mockNews, publishedAt: expect.any(Date) }
      mockNewsRepository.create.mockReturnValue(newsWithPublishedAt)
      mockNewsRepository.save.mockResolvedValue(newsWithPublishedAt)

      const result = await service.create(createNewsDto)

      expect(result.publishedAt).toBeDefined()
    })
  })

  describe("findAll", () => {
    it("should return all news in uzbek language", async () => {
      mockNewsRepository.find.mockResolvedValue([mockNews])

      const result = await service.findAll("uz")

      expect(mockNewsRepository.find).toHaveBeenCalledWith({
        order: { createdAt: "DESC" },
      })
      expect(result[0].title).toBe("Test yangilik")
      expect(result[0].description).toBe("Test tavsif")
    })

    it("should return all news in russian language", async () => {
      mockNewsRepository.find.mockResolvedValue([mockNews])

      const result = await service.findAll("ru")

      expect(result[0].title).toBe("Тестовая новость")
      expect(result[0].description).toBe("Тестовое описание")
    })
  })

  describe("findOne", () => {
    it("should return news by id in specified language", async () => {
      mockNewsRepository.findOne.mockResolvedValue(mockNews)

      const result = await service.findOne("test-id", "en")

      expect(mockNewsRepository.findOne).toHaveBeenCalledWith({
        where: { id: "test-id" },
      })
      expect(result.title).toBe("Test news")
      expect(result.description).toBe("Test description")
    })

    it("should throw exception if news not found", async () => {
      mockNewsRepository.findOne.mockResolvedValue(null)

      await expect(service.findOne("invalid-id")).rejects.toThrow(
        TranslatableException
      )
    })
  })

  describe("remove", () => {
    it("should remove news successfully", async () => {
      mockNewsRepository.findOne.mockResolvedValue(mockNews)
      mockNewsRepository.remove.mockResolvedValue(mockNews)

      const result = await service.remove("test-id")

      expect(mockNewsRepository.findOne).toHaveBeenCalledWith({
        where: { id: "test-id" },
      })
      expect(mockNewsRepository.remove).toHaveBeenCalledWith(mockNews)
      expect(result.message).toBe("Yangilik muvaffaqiyatli o'chirildi")
    })

    it("should throw exception if news not found for removal", async () => {
      mockNewsRepository.findOne.mockResolvedValue(null)

      await expect(service.remove("invalid-id")).rejects.toThrow(
        TranslatableException
      )
    })
  })
})
