// @modules/auth/strategies/jwt.strategy.ts

import { Injectable } from "@nestjs/common"
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, Strategy } from "passport-jwt"
import { ConfigService } from "@nestjs/config"
import { Role } from "src/types/Role"

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    const jwtSecret = config.get<string>("JWT_SECRET")
    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not defined in environment variables")
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    })
  }

  async validate(
    payload: { sub: string; role: Role } = { role: Role.CLIENT, sub: "" }
  ) {
    return { userId: payload.sub, role: Role[payload.role] }
  }
}
