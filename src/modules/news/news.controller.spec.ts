import { Test, TestingModule } from "@nestjs/testing"
import { NewsController } from "./news.controller"
import { NewsService } from "./news.service"
import { CreateNewsDto } from "./dto/create-news.dto"
import { UpdateNewsDto } from "./dto/update-news.dto"
import { NewsStatus } from "./entities/news.entity"
import { Lang } from "../types/Lang"

describe("NewsController", () => {
  let controller: NewsController
  let service: NewsService

  const mockNewsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  }

  const mockNews = {
    id: "test-id",
    imageUrl: "https://example.com/image.jpg",
    status: NewsStatus.PUBLISHED,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    title: "Test yangilik",
    description: "Test tavsif",
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NewsController],
      providers: [
        {
          provide: NewsService,
          useValue: mockNewsService,
        },
      ],
    }).compile()

    controller = module.get<NewsController>(NewsController)
    service = module.get<NewsService>(NewsService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe("create", () => {
    it("should create news successfully", async () => {
      const createNewsDto: CreateNewsDto = {
        imageUrl: "https://example.com/image.jpg",
        status: NewsStatus.DRAFT,
        translations: [
          { lang: Lang.uz, title: "Test", description: "Test desc" },
          { lang: Lang.ru, title: "Тест", description: "Тест описание" },
          { lang: Lang.en, title: "Test", description: "Test description" },
        ],
      }

      mockNewsService.create.mockResolvedValue(mockNews)

      const result = await controller.create(createNewsDto)

      expect(service.create).toHaveBeenCalledWith(createNewsDto)
      expect(result).toEqual(mockNews)
    })
  })

  describe("findAll", () => {
    it("should return news list in uzbek language by default", async () => {
      const newsList = [mockNews]
      mockNewsService.findAll.mockResolvedValue(newsList)

      const result = await controller.findAll()

      expect(service.findAll).toHaveBeenCalledWith("uz")
      expect(result).toEqual(newsList)
    })

    it("should return news list in specified language", async () => {
      const newsList = [{ ...mockNews, title: "Тестовая новость" }]
      mockNewsService.findAll.mockResolvedValue(newsList)

      const result = await controller.findAll("ru")

      expect(service.findAll).toHaveBeenCalledWith("ru")
      expect(result).toEqual(newsList)
    })
  })

  describe("findOne", () => {
    it("should return news by id in uzbek language by default", async () => {
      mockNewsService.findOne.mockResolvedValue(mockNews)

      const result = await controller.findOne("test-id")

      expect(service.findOne).toHaveBeenCalledWith("test-id", "uz")
      expect(result).toEqual(mockNews)
    })

    it("should return news by id in specified language", async () => {
      const englishNews = { ...mockNews, title: "Test news" }
      mockNewsService.findOne.mockResolvedValue(englishNews)

      const result = await controller.findOne("test-id", "en")

      expect(service.findOne).toHaveBeenCalledWith("test-id", "en")
      expect(result).toEqual(englishNews)
    })
  })

  describe("update", () => {
    it("should update news successfully", async () => {
      const updateNewsDto: UpdateNewsDto = {
        imageUrl: "https://example.com/updated-image.jpg",
        status: NewsStatus.PUBLISHED,
      }

      const updatedNews = { ...mockNews, ...updateNewsDto }
      mockNewsService.update.mockResolvedValue(updatedNews)

      const result = await controller.update("test-id", updateNewsDto)

      expect(service.update).toHaveBeenCalledWith("test-id", updateNewsDto)
      expect(result).toEqual(updatedNews)
    })
  })

  describe("remove", () => {
    it("should remove news successfully", async () => {
      const removeResponse = { message: "Yangilik muvaffaqiyatli o'chirildi" }
      mockNewsService.remove.mockResolvedValue(removeResponse)

      const result = await controller.remove("test-id")

      expect(service.remove).toHaveBeenCalledWith("test-id")
      expect(result).toEqual(removeResponse)
    })
  })
})
