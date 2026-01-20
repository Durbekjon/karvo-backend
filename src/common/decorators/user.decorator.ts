import { createParamDecorator, ExecutionContext } from "@nestjs/common"
import { FastifyRequest } from "fastify"
import { TranslatableException } from "@/utils/exception"
export const User = createParamDecorator((data, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<FastifyRequest>()
  if (!request.user) {
    throw new TranslatableException("error.unauthorized", null, 401)
  }
  return request.user
})
