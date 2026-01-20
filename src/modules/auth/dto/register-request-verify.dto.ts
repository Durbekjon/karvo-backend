// @modules/auth/dto/register-request-verify.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import { IsPhoneNumber, IsString, Length } from "class-validator"

export class RegisterRequestVerifyDto {
  @ApiProperty({ example: "+998901234567" })
  @IsPhoneNumber("UZ")
  phone: string

  @ApiProperty({ example: "123456" })
  @IsString()
  @Length(6, 6)
  code: string
}


