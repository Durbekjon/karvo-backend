import { ApiProperty } from "@nestjs/swagger"
import { IsString, IsNumber, IsUrl, IsNotEmpty, Min } from "class-validator"

export class CreateCampaignDto {
  @ApiProperty({
    example: "My Product Campaign",
    description: "Campaign name",
  })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({
    example: "LINK_CLICKS",
    description: "Campaign objective (LINK_CLICKS, CONVERSIONS, etc.)",
  })
  @IsString()
  @IsNotEmpty()
  objective: string

  @ApiProperty({
    example: 10000,
    description: "Daily budget in cents (100 = $1.00)",
  })
  @IsNumber()
  @Min(100)
  budget: number

  @ApiProperty({
    example: "https://example.com/product?ref=abc123",
    description: "Target URL for the campaign",
  })
  @IsUrl()
  targetUrl: string

  @ApiProperty({
    example: "uuid-referral-link-id",
    description: "Referral link ID this campaign is for",
  })
  @IsString()
  @IsNotEmpty()
  referralLinkId: string
}
