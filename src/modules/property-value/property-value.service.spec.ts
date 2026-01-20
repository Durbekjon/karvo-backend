import { Test, TestingModule } from "@nestjs/testing"
import { PropertyValueService } from "./property-value.service"

describe("PropertyValueService", () => {
  let service: PropertyValueService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PropertyValueService],
    }).compile()

    service = module.get<PropertyValueService>(PropertyValueService)
  })

  it("should be defined", () => {
    expect(service).toBeDefined()
  })
})
