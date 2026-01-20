import { Test, TestingModule } from "@nestjs/testing"
import { PropertyValueTranslationController } from "./property-value-translation.controller"
import { PropertyValueTranslationService } from "./property-value-translation.service"

describe("PropertyValueTranslationController", () => {
  let controller: PropertyValueTranslationController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertyValueTranslationController],
      providers: [PropertyValueTranslationService],
    }).compile()

    controller = module.get<PropertyValueTranslationController>(
      PropertyValueTranslationController
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
