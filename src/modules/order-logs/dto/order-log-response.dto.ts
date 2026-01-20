import { ApiProperty } from "@nestjs/swagger"
import { LogEntity, LogSource, LogActionPayload } from "../entities/log.entity"

export class OrderLogDto {
  @ApiProperty({ description: "Log ID" })
  id: string
  @ApiProperty({ description: "Order ID" })
  orderId: string
  @ApiProperty({ enum: LogSource, description: "Log source" })
  source: LogSource
  @ApiProperty({ description: "Log category" })
  category: string
  @ApiProperty({ description: "Action payload", type: () => Object, nullable: true })
  action: LogActionPayload | null
  @ApiProperty({ description: "Message content", nullable: true })
  message: string | null
  @ApiProperty({ description: "Difference payload", type: () => Object, nullable: true })
  diff: Record<string, any> | null
  @ApiProperty({ description: "Author user ID", nullable: true })
  byUserId: string | null
  @ApiProperty({ description: "Creation timestamp", type: String, format: "date-time" })
  createdAt: Date

  constructor(entity: LogEntity) {
    this.id = entity.id
    this.orderId = entity.orderId
    this.source = entity.source
    this.category = entity.category
    this.action = entity.action
    this.message = entity.message
    this.diff = entity.diff
    this.byUserId = entity.byUserId
    this.createdAt = entity.createdAt
  }

  static fromEntity(entity: LogEntity): OrderLogDto {
    return new OrderLogDto(entity)
  }
}

export class OrderLogsMetaDto {
  @ApiProperty()
  page: number
  @ApiProperty()
  limit: number
  @ApiProperty()
  total: number

  constructor(page: number, limit: number, total: number) {
    this.page = page
    this.limit = limit
    this.total = total
  }
}

export class OrderLogsResponseDto {
  @ApiProperty({ type: [OrderLogDto] })
  data: OrderLogDto[]
  @ApiProperty({ description: "Total logs count" })
  total: number
  @ApiProperty({ type: () => OrderLogsMetaDto })
  meta: OrderLogsMetaDto

  constructor(data: OrderLogDto[], total: number, meta: OrderLogsMetaDto) {
    this.data = data
    this.total = total
    this.meta = meta
  }

  static fromEntities(
    entities: LogEntity[],
    page: number,
    limit: number,
    total: number
  ): OrderLogsResponseDto {
    const data = entities.map(OrderLogDto.fromEntity)
    return new OrderLogsResponseDto(data, total, new OrderLogsMetaDto(page, limit, total))
  }
}


