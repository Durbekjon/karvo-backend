import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsString, IsUUID } from "class-validator"

export class CreateSliderItemDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  desktopImage?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  tabletImage?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  mobileImage?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  subtitle?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  linkUrl?: string

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  productId?: string
}
