import { PaginationInterceptor } from "./pagination.interceptor"
import { Reflector } from "@nestjs/core"

describe("PaginationInterceptor", () => {
  it("should be defined", () => {
    const reflector = new Reflector()
    expect(new PaginationInterceptor(reflector)).toBeDefined()
  })
})
