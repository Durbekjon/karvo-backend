import { ApiProperty } from "@nestjs/swagger"
import { UserResponseDto } from "@modules/user/dto/user-responce.dto"

export class LoginResponseDto {
  @ApiProperty({
    example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    description: "JWT access token",
  })
  accessToken: string

  @ApiProperty({
    type: () => UserResponseDto,
    description: "User ma'lumotlari (seller lar uchun Facebook API key bilan)",
  })
  user: UserResponseDto
}

export class RegisterResponseDto {
  @ApiProperty({
    example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    description: "JWT access token",
  })
  accessToken: string

  @ApiProperty({
    type: () => UserResponseDto,
    description: "User ma'lumotlari (seller lar uchun Facebook API key bilan)",
  })
  user: UserResponseDto
}
