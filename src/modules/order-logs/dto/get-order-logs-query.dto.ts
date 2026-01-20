import { Max } from "class-validator"
import { ApiPropertyOptional } from "@nestjs/swagger"

import { PaginationDto } from "src/common/dto/pagination.dto"

export class GetOrderLogsQueryDto extends PaginationDto {
  @ApiPropertyOptional({
    description: "Number of logs per page (max 100)",
    default: 20,
    maximum: 100,
  })
  @Max(100)
  limit = 20
}


