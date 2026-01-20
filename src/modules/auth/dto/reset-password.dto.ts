// @modules/auth/dto/reset-password.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import { IsPhoneNumber, IsString, Length, MinLength } from "class-validator"

export class ResetPasswordDto {
  @ApiProperty({ example: "+998901234567" })
  @IsPhoneNumber("UZ")
  phone: string

  @ApiProperty({ example: "123456" })
  @IsString()
  @Length(6, 6)
  otpCode: string

  @ApiProperty({ example: "NewPassword123" })
  @IsString()
  @MinLength(6)
  newPassword: string
}


