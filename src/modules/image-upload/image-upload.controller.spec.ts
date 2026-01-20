import { Test, TestingModule } from "@nestjs/testing"
import { ImageUploadController } from "./image-upload.controller"
import { ImageUploadService } from "./image-upload.service"

describe("ImageUploadController", () => {
  let controller: ImageUploadController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ImageUploadController],
      providers: [
        {
          provide: ImageUploadService,
          useValue: {
            uploadSingle: jest.fn(),
            uploadMany: jest.fn(),
            deleteFile: jest.fn(),
          },
        },
      ],
    }).compile()

    controller = module.get<ImageUploadController>(ImageUploadController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
