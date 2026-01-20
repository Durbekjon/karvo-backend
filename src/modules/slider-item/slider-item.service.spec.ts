import { Test, TestingModule } from "@nestjs/testing"
import { SliderItemService } from "./slider-item.service"

describe("SliderItemService", () => {
  let service: SliderItemService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SliderItemService],
    }).compile()

    service = module.get<SliderItemService>(SliderItemService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
