import { Test, TestingModule } from "@nestjs/testing"
import { OrderItemPropertyController } from "./order-item-property.controller"
import { OrderItemPropertyService } from "./order-item-property.service"

describe("OrderItemPropertyController", () => {
  let controller: OrderItemPropertyController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderItemPropertyController],
      providers: [OrderItemPropertyService],
    }).compile()

    controller = module.get<OrderItemPropertyController>(
      OrderItemPropertyController
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
