import { Test, TestingModule } from "@nestjs/testing"
import { CartItemPropertyController } from "./cart-item-property.controller"
import { CartItemPropertyService } from "./cart-item-property.service"

describe("CartItemPropertyController", () => {
  let controller: CartItemPropertyController

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CartItemPropertyController],
      providers: [CartItemPropertyService],
    }).compile()

    controller = module.get<CartItemPropertyController>(
      CartItemPropertyController
    )
  })

  it("should be defined", () => {
    expect(controller).toBeDefined()
  })
})
