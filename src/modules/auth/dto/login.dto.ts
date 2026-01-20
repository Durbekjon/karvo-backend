// @modules/auth/dto/login.dto.ts

import { ApiProperty } from "@nestjs/swagger"
import { IsString, MinLength } from "class-validator"
import { RequestOtpDto } from "./request-otp.dto"

export class LoginDto extends RequestOtpDto {
  @ApiProperty({ example: "mysecret123" })
  @IsString()
  @MinLength(6)
  password: string
}
