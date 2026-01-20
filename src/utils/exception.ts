import { HttpException, HttpStatus } from "@nestjs/common"

export class TranslatableException extends HttpException {
  constructor(
    public readonly key: string,
    public readonly args: Record<string, any> | null = null,
    public readonly statusCode: HttpStatus = HttpStatus.BAD_REQUEST
  ) {
    super({ key, ...(args || {}) }, statusCode)
  }
}
