// src/banner/dto/create-banner.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import {
  IsOptional,
  IsString,
  IsUrl,
  IsBoolean,
  IsInt,
  Min,
} from "class-validator"
import { Transform } from "class-transformer"

export class CreateBannerDto {
  @ApiProperty({ example: "https://example.com/product/123", required: false })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: "URL manzil noto'g'ri formatda" })
  url?: string

  @ApiProperty({
    example: "https://ik.imagekit.io/karvo/banner-desktop.jpg",
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: "Desktop rasm URL noto'g'ri formatda" })
  desktopImageUrl?: string

  @ApiProperty({
    example: "https://ik.imagekit.io/karvo/banner-tablet.jpg",
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: "Tablet rasm URL noto'g'ri formatda" })
  tabletImageUrl?: string

  @ApiProperty({
    example: "https://ik.imagekit.io/karvo/banner-mobile.jpg",
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: "Mobile rasm URL noto'g'ri formatda" })
  mobileImageUrl?: string

  @ApiProperty({
    example: 1,
    required: false,
    description: "Ko'rsatilish tartibi",
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === "" || value === undefined ? undefined : parseInt(value, 10)
  )
  @IsInt({ message: "Tartib raqami butun son bo'lishi kerak" })
  @Min(0, { message: "Tartib raqami 0 dan kichik bo'lmasligi kerak" })
  sortOrder?: number

  @ApiProperty({ example: true, required: false, description: "Faol holat" })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" ? value === "true" : Boolean(value)
  )
  @IsBoolean({ message: "isActive qiymati boolean bo'lishi kerak" })
  isActive?: boolean
}
