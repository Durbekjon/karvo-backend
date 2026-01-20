// @modules/auth/dto/request-otp.dto.ts

import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsPhoneNumber } from "class-validator"

export class RequestOtpDto {
  @ApiProperty({ example: "+998901234567" })
  @IsPhoneNumber("UZ")
  phone: string
  @ApiProperty({
    example: false,
    required: false,
    description:
      "Is the request coming from a mobile app? exposes user verification and pasword reset with otp only",
  })
  @IsOptional()
  isMobile?: boolean
}
