import { ApiProperty } from "@nestjs/swagger"
import { IsArray, IsEnum, IsNotEmpty, IsString, IsUUID, ArrayNotEmpty } from "class-validator"
import { OrderStatus } from "@/types/order-status.enum"

export class BatchUpdateOrderStatusDto {
  @ApiProperty({ type: [String], example: ["uuid-1", "uuid-2"] })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID("4", { each: true })
  orderIDs: string[]

  @ApiProperty({ enum: OrderStatus, example: OrderStatus.DELIVERED })
  @IsString()
  @IsNotEmpty()
  @IsEnum(OrderStatus)
  status: OrderStatus
}


