import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common"
import { randomUUID } from "crypto"
import { Observable } from "rxjs"
import { CorrelationContext } from "@common/logger/correlation.context"

@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp()
    const req = http.getRequest()
    const res = http.getResponse()

    // read or create correlation id
    const incoming =
      req.headers["x-correlation-id"] || req.headers["x-request-id"]
    const correlationId =
      (Array.isArray(incoming) ? incoming[0] : incoming) || randomUUID()

    // expose on response
    if (res?.header) res.header("x-correlation-id", String(correlationId))

    return CorrelationContext.runWithCorrelationId(String(correlationId), () =>
      next.handle()
    )
  }
}


