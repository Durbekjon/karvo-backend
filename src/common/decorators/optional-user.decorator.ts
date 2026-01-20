import { createParamDecorator, ExecutionContext } from "@nestjs/common"
import { FastifyRequest } from "fastify"
import { UserService } from "@modules/user/user.service"

export const OptionalUser = createParamDecorator(
  async (data: unknown, ctx: ExecutionContext): Promise<any> => {
    const request = ctx.switchToHttp().getRequest<FastifyRequest>()
    
    // If no user in request (not authenticated), return null
    if (!request.user || !request.user.sub) {
      return null
    }

    return {userId:request.user.sub}
  }
)
