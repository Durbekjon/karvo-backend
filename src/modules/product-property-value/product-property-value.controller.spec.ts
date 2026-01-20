import { Test, TestingModule } from "@nestjs/testing"
import { ProductPropertyValueController } from "./product-property-value.controller"
import { ProductPropertyValueService } from "./product-property-value.service"

describe("ProductPropertyValueController", () => {
  let controller: ProductPropertyValueController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductPropertyValueController],
      providers: [ProductPropertyValueService],
    }).compile()

    controller = module.get<ProductPropertyValueController>(
      ProductPropertyValueController
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
