import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsNotEmpty, IsNumber, IsOptional } from "class-validator"

export class ReferralOrderDto {
  @ApiProperty({
    example: "Sherzod",
    description: "Client full name",
  })
  @IsString()
  @IsNotEmpty()
  client_full_name: string

  @ApiProperty({
    example: "+998637095949",
    description: "Customer phone number",
  })
  @IsString()
  @IsNotEmpty()
  customer_phone: string

  @ApiProperty({
    example: 212212,
    description: "Referral link code (stream_id)",
  })
  @IsNumber()
  stream_id: number

  @ApiProperty({
    example: "api_njfkenf29fn2482neufwej",
    description: "Seller API key",
  })
  @IsString()
  @IsNotEmpty()
  api_key: string
}
