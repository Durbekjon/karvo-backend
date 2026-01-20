import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { Request } from "express"

@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req: Request = context.switchToHttp().getRequest()

    const authHeader = req.headers["authorization"]
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      req.user = undefined
      return true
    }

    const token = authHeader.split(" ")[1]

    try {
      const payload = await this.jwtService.verifyAsync(token)
      req.user = payload
    } catch (err) {
      req.user = undefined
    }

    return true
  }
}
