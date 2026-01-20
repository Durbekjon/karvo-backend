import { Test, TestingModule } from "@nestjs/testing"
import { ConfigService } from "@nestjs/config"
import { ImageUploadService } from "./image-upload.service"

describe("ImageUploadService", () => {
  let service: ImageUploadService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImageUploadService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              const map: Record<string, string> = {
                IMAGEKIT_PUBLIC_KEY: "public_key",
                IMAGEKIT_PRIVATE_KEY: "private_key",
                IMAGEKIT_URL_ENDPOINT: "https://example.cdn",
                IMAGEKIT_FOLDER: "/test",
              }
              return map[key]
            },
          },
        },
      ],
    }).compile()

    service = module.get<ImageUploadService>(ImageUploadService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
