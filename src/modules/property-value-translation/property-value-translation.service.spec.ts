import { Test, TestingModule } from "@nestjs/testing"
import { PropertyValueTranslationService } from "./property-value-translation.service"

describe("PropertyValueTranslationService", () => {
  let service: PropertyValueTranslationService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertyValueTranslationService],
    }).compile()

    service = module.get<PropertyValueTranslationService>(
      PropertyValueTranslationService
    )
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
