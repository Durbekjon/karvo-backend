import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsNotEmpty, Matches } from "class-validator"

export class SetAdAccountDto {
  @ApiProperty({
    example: "act_123456789",
    description: "Facebook Ad Account ID (must start with 'act_')",
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^act_\d+$/, {
    message: "Ad Account ID must be in format 'act_123456789'",
  })
  adAccountId: string
}
