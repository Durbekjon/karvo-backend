import { Test, TestingModule } from "@nestjs/testing"
import { SubcategoryTranslationController } from "./subcategory-translation.controller"
import { SubcategoryTranslationService } from "./subcategory-translation.service"

describe("SubcategoryTranslationController", () => {
  let controller: SubcategoryTranslationController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubcategoryTranslationController],
      providers: [SubcategoryTranslationService],
    }).compile()

    controller = module.get<SubcategoryTranslationController>(
      SubcategoryTranslationController
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
