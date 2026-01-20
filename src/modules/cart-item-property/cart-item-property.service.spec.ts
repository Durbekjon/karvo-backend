import { Test, TestingModule } from "@nestjs/testing"
import { CartItemPropertyService } from "./cart-item-property.service"

describe("CartItemPropertyService", () => {
  let service: CartItemPropertyService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CartItemPropertyService],
    }).compile()

    service = module.get<CartItemPropertyService>(CartItemPropertyService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
