import { ApiProperty } from "@nestjs/swagger"

export class ApiResponseDto<T = any> {
  @ApiProperty({
    description: "Response data",
    example: {},
  })
  data!: T

  @ApiProperty({
    description: "Response message",
    example: "success",
    required: false,
  })
  message?: string

  @ApiProperty({
    description: "Language",
    example: "uz",
    required: false,
  })
  lang?: string

  constructor()
  constructor(data: T)
  constructor(data: T, message: string)
  constructor(data: T, message: string, lang: string)
  constructor(partial?: Partial<ApiResponseDto<T>>)
  constructor(...args: any[]) {
    if (args.length === 0) return
    if (
      args.length === 1 &&
      typeof args[0] === "object" &&
      !Array.isArray(args[0])
    ) {
      Object.assign(this, args[0])
      return
    }
    this.data = args[0]
    if (args.length >= 2) this.message = args[1]
    if (args.length >= 3) this.lang = args[2]
  }
}

export class PaginatedResponseDto<T = any> {
  data!: T[]
  total!: number
  page!: number
  limit!: number
  message?: string
  lang?: string

  constructor()
  constructor(data: T[], total: number, page: number, limit: number)
  constructor(
    data: T[],
    total: number,
    page: number,
    limit: number,
    lang: string
  )
  constructor(partial?: Partial<PaginatedResponseDto<T>>)
  constructor(...args: any[]) {
    if (args.length === 0) return
    if (
      args.length === 1 &&
      typeof args[0] === "object" &&
      !Array.isArray(args[0])
    ) {
      Object.assign(this, args[0])
      return
    }
    this.data = args[0]
    this.total = args[1]
    this.page = args[2]
    this.limit = args[3]
    if (args.length >= 5) this.lang = args[4]
  }
}

export class SuccessMessageDto {
  message!: string
  lang?: string

  constructor()
  constructor(message: string)
  constructor(message: string, lang: string)
  constructor(partial?: Partial<SuccessMessageDto>)
  constructor(...args: any[]) {
    if (args.length === 0) return
    if (args.length === 1 && typeof args[0] === "object") {
      Object.assign(this, args[0])
      return
    }
    this.message = args[0]
    if (args.length >= 2) this.lang = args[1]
  }
}
