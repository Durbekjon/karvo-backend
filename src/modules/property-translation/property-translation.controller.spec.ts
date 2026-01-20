import { Test, TestingModule } from "@nestjs/testing"
import { PropertyTranslationController } from "./property-translation.controller"
import { PropertyTranslationService } from "./property-translation.service"

describe("PropertyTranslationController", () => {
  let controller: PropertyTranslationController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertyTranslationController],
      providers: [PropertyTranslationService],
    }).compile()

    controller = module.get<PropertyTranslationController>(
      PropertyTranslationController
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
