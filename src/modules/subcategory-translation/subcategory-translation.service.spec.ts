import { Test, TestingModule } from "@nestjs/testing"
import { SubcategoryTranslationService } from "./subcategory-translation.service"

describe("SubcategoryTranslationService", () => {
  let service: SubcategoryTranslationService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SubcategoryTranslationService],
    }).compile()

    service = module.get<SubcategoryTranslationService>(
      SubcategoryTranslationService
    )
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
