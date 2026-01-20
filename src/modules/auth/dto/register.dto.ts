// @modules/auth/dto/register-with-otp-token.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import {
  IsEnum,
  IsOptional,
  IsString,
  Length,
  MinLength,
  IsPhoneNumber,
} from "class-validator"
import { Role } from "src/types/Role"

export class RegisterDto {
  @ApiProperty({ example: "+998901234567" })
  @IsPhoneNumber("UZ")
  phone: string
  @ApiProperty({ example: "Ali Valiyev" })
  @IsString()
  @MinLength(3)
  name: string

  @ApiProperty({ example: "P@ssw0rd!" })
  @IsString()
  @MinLength(6)
  password: string

  @ApiProperty({
    enum: [Role.CLIENT, Role.SELLER],
    required: false,
    default: Role.CLIENT,
    description: "Only CLIENT or SELLER roles are allowed for registration",
  })
  @IsOptional()
  @IsEnum([Role.CLIENT, Role.SELLER], {
    message: "Only CLIENT or SELLER roles are allowed for registration",
  })
  role?: Role.CLIENT | Role.SELLER

  @ApiProperty({ example: "123456" })
  @IsString()
  @Length(6, 6)
  otpCode: string
}
