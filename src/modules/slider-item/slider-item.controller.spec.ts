import { Test, TestingModule } from "@nestjs/testing"
import { SliderItemController } from "./slider-item.controller"
import { SliderItemService } from "./slider-item.service"

describe("SliderItemController", () => {
  let controller: SliderItemController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SliderItemController],
      providers: [SliderItemService],
    }).compile()

    controller = module.get<SliderItemController>(SliderItemController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
