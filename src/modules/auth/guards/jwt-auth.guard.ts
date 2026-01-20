import {
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { AuthGuard } from "@nestjs/passport"
import { AuthService } from "../auth.service"
import { FastifyReply, FastifyRequest } from "fastify"
import { UserService } from "@modules/user/user.service"
@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {}

@Injectable()
export class JwtRefreshGuard extends AuthGuard("jwt") {
  constructor(private readonly authService: AuthService, private readonly userService: UserService) {
    super()
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<FastifyRequest>()

    const can = await super.canActivate(context)
    if (!can) throw new UnauthorizedException()

    const user = req.user // { userId }
    if (!user) throw new UnauthorizedException("Tokenda user ma'lumotlari yo'q")
    if (!user.userId) throw new UnauthorizedException("Tokenda userId yo'q")
    const isUserActive = await this.userService.findOne(user.userId)
    if (!isUserActive.isActive) throw new ForbiddenException("Foydalanuvchi bloklangan")
    // const newToken = await this.authService.generateTokens(user)

    // 🔄 Yangi tokenni `x-access-token` header orqali qaytaramiz
    // res.header("x-access-token", newToken)

    return true
  }
}
