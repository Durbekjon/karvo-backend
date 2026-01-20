import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { Observable, map } from "rxjs"
import { FastifyReply } from "fastify"
@Injectable()
export class PaginationInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const isPaginated = this.reflector.get<boolean>(
      "isPaginated",
      context.getHandler()
    )

    if (!isPaginated) {
      return next.handle()
    }

    const res = context.switchToHttp().getResponse<FastifyReply>()

    return next.handle().pipe(
      map((data) => {
        if (
          data &&
          typeof data === "object" &&
          "data" in data &&
          "total" in data &&
          Array.isArray(data.data)
        ) {
          const start = 0
          const end = data.data.length - 1
          res.header("Content-Range", `items ${start}-${end}/${data.total}`)
          return data.data
        }
        return data
      })
    )
  }
}
