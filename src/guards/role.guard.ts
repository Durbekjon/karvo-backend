import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { ROLES_KEY } from "src/common/decorators/roles.decorator"
import { FastifyRequest } from "fastify"
import { Role } from "src/types/Role"
import { UserService } from "@modules/user/user.service"
import { instanceToPlain } from "class-transformer"
import { UserStatus } from "src/types/User"

// Type augmentation for FastifyRequest.user
declare module "fastify" {
  interface FastifyRequest {
    user?: {
      userId: string
      role: Role
      [key: string]: any
    }
  }
}
@Injectable()
export class RoleGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private userService: UserService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!requiredRoles) return true

    const request = context.switchToHttp().getRequest<FastifyRequest>()
    const jwtUser = request.user as { userId: string }
    if (!jwtUser) return false
    const user = await this.userService.findOne(jwtUser.userId)
    if (!user) return false
    if (user.isActive === false) return false
    if (user.status === UserStatus.GUEST) return false
    if (!requiredRoles.some((r) => r === user.role)) return false
    request.user = {
      ...instanceToPlain(user),
      userId: user.id,
      role: user.role,
    }
    return requiredRoles.includes(user.role)
  }
}
