import { Test, TestingModule } from "@nestjs/testing"
import { OrderItemPropertyService } from "./order-item-property.service"

describe("OrderItemPropertyService", () => {
  let service: OrderItemPropertyService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrderItemPropertyService],
    }).compile()

    service = module.get<OrderItemPropertyService>(OrderItemPropertyService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
