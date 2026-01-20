// @modules/auth/interceptors/refresh-token.interceptor.ts
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common"
import { Observable } from "rxjs"
import { map } from "rxjs/operators"
import { AuthService } from "../auth.service"

@Injectable()
export class RefreshTokenInterceptor implements NestInterceptor {
  constructor(private readonly authService: AuthService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp()
    const request = ctx.getRequest()
    const response = ctx.getResponse()

    return next.handle().pipe(
      map(async (data) => {
        const user = request.user
        if (user?.userId) {
          // const newToken = await this.authService.generateTokens(user)
          // response.setHeader("x-access-token", newToken)
        }
        return data
      })
    )
  }
}
