import { Test, TestingModule } from "@nestjs/testing"
import { PropertyTranslationService } from "./property-translation.service"

describe("PropertyTranslationService", () => {
  let service: PropertyTranslationService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertyTranslationService],
    }).compile()

    service = module.get<PropertyTranslationService>(PropertyTranslationService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
