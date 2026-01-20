import { OrderStatus } from "@/types/order-status.enum";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum } from "class-validator";

export class UpdateOrderStatusDto {
  @ApiProperty({
    enum: OrderStatus,
    description: "Order status",
  })
  @IsEnum(OrderStatus)
  status: OrderStatus
}