// @modules/auth/dto/register-request.dto.ts
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsEnum, IsOptional, IsPhoneNumber, IsString, Length, MinLength } from "class-validator"
import { Role } from "src/types/Role"

export class RegisterRequestDto {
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

  @ApiProperty({ enum: [Role.CLIENT, Role.SELLER], required: false, default: Role.CLIENT })
  @IsOptional()
  @IsEnum([Role.CLIENT, Role.SELLER])
  role?: Role.CLIENT | Role.SELLER

  @ApiPropertyOptional({ description: "Server-generated OTP code", readOnly: true })
  @IsOptional()
  @IsString()
  @Length(6, 6)
  otp?: string
}


