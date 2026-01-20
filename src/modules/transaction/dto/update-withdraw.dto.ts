import { ApiProperty } from "@nestjs/swagger"
import { IsIn, IsUUID } from "class-validator"

export class WithdrawStatusParamDto {
  @ApiProperty({
    description: "Withdraw Request ID (Balansdan pul yechish uchun so'rov ID)",
  })
  @IsUUID()
  id: string

  @ApiProperty({
    enum: ["completed", "rejected"],
    description:
      "Withdraw status (Balansdan pul yechish uchun so'rov statusi: accepted, rejected)",
  })
  @IsIn(["completed", "rejected"])
  status: "completed" | "rejected"
}
