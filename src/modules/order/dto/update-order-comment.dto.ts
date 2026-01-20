import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsNotEmpty } from "class-validator"

export class UpdateOrderCommentDto {
  @ApiProperty({
    example: "Customer requested express delivery",
    description: "Comment for the order",
  })
  @IsString()
  @IsNotEmpty()
  comment: string
}