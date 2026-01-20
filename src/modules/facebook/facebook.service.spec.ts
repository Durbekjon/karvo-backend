import { Test, TestingModule } from "@nestjs/testing"
import { FacebookService } from "./facebook.service"
import { ConfigService } from "@nestjs/config"
import { getRepositoryToken } from "@nestjs/typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"
import { Repository } from "typeorm"

describe("FacebookService", () => {
  let service: FacebookService
  let mockSellerRepo: Partial<Repository<Seller>>
  let mockConfigService: Partial<ConfigService>

  beforeEach(async () => {
    mockSellerRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
    }

    mockConfigService = {
      get: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FacebookService,
        {
          provide: getRepositoryToken(Seller),
          useValue: mockSellerRepo,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile()

    service = module.get<FacebookService>(FacebookService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })

  describe("generateApiKey", () => {
    it("should generate API key with fb_ prefix", () => {
      const apiKey = service.generateApiKey()
      expect(apiKey).toMatch(/^fb_[a-f0-9]{32}$/)
    })
  })

  describe("initializeSellerFacebookApi", () => {
    it("should generate new API key for seller without one", async () => {
      const sellerId = "test-seller-id"
      const seller = { id: sellerId, facebookApiKey: null }
      const updatedSeller = { ...seller, facebookApiKey: "fb_test123" }

      ;(mockSellerRepo.findOne as jest.Mock).mockResolvedValue(seller)
      ;(mockSellerRepo.save as jest.Mock).mockResolvedValue(updatedSeller)

      const result = await service.initializeSellerFacebookApi(sellerId)

      expect(result).toMatch(/^fb_[a-f0-9]{32}$/)
      expect(mockSellerRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          facebookApiKey: expect.stringMatching(/^fb_[a-f0-9]{32}$/),
        })
      )
    })

    it("should return existing API key if already exists", async () => {
      const sellerId = "test-seller-id"
      const existingApiKey = "fb_existing123"
      const seller = { id: sellerId, facebookApiKey: existingApiKey }

      ;(mockSellerRepo.findOne as jest.Mock).mockResolvedValue(seller)

      const result = await service.initializeSellerFacebookApi(sellerId)

      expect(result).toBe(existingApiKey)
      expect(mockSellerRepo.save).not.toHaveBeenCalled()
    })
  })

  describe("getSellerApiKey", () => {
    it("should return seller API key", async () => {
      const sellerId = "test-seller-id"
      const apiKey = "fb_test123"
      const seller = { facebookApiKey: apiKey }

      ;(mockSellerRepo.findOne as jest.Mock).mockResolvedValue(seller)

      const result = await service.getSellerApiKey(sellerId)

      expect(result).toBe(apiKey)
    })

    it("should return null if seller not found", async () => {
      ;(mockSellerRepo.findOne as jest.Mock).mockResolvedValue(null)

      const result = await service.getSellerApiKey("non-existent")

      expect(result).toBeNull()
    })
  })
})
