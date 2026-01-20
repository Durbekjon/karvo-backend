// pagination.decorator.ts
import { applyDecorators, SetMetadata } from "@nestjs/common"
import {
  ApiExtraModels,
  ApiQuery,
  ApiOkResponse,
  getSchemaPath,
} from "@nestjs/swagger"
import { PaginationDto } from "../dto/pagination.dto"

export const PAGINATED_ROUTE = "isPaginated"
export function Paginated(entity?: any) {
  return applyDecorators(
    ApiExtraModels(PaginationDto),
    ApiQuery({ name: "page", required: false, type: Number }),
    ApiQuery({ name: "limit", required: false, type: Number })
  )
}
