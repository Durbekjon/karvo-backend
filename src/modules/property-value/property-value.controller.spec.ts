import { Test, TestingModule } from "@nestjs/testing"
import { PropertyValueController } from "./property-value.controller"
import { PropertyValueService } from "./property-value.service"

describe("PropertyValueController", () => {
  let controller: PropertyValueController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertyValueController],
      providers: [PropertyValueService],
    }).compile()

    controller = module.get<PropertyValueController>(PropertyValueController)
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
