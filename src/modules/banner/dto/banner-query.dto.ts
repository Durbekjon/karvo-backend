// src/banner/dto/banner-query.dto.ts
import { ApiProperty } from "@nestjs/swagger"
import { IsOptional, IsBoolean, IsInt, Min } from "class-validator"
import { Transform } from "class-transformer"

export class BannerQueryDto {
  @ApiProperty({
    example: 1,
    required: false,
    default: 1,
    description: "Sahifa raqami",
  })
  @IsOptional()
  @Transform(({ value }) => (value === undefined ? 1 : parseInt(value, 10)))
  @IsInt({ message: "Sahifa raqami butun son bo'lishi kerak" })
  @Min(1, { message: "Sahifa raqami 1 dan kichik bo'lmasligi kerak" })
  page: number = 1

  @ApiProperty({
    example: 10,
    required: false,
    default: 10,
    description: "Sahifadagi elementlar soni",
  })
  @IsOptional()
  @Transform(({ value }) => (value === undefined ? 10 : parseInt(value, 10)))
  @IsInt({ message: "Limit butun son bo'lishi kerak" })
  @Min(1, { message: "Limit 1 dan kichik bo'lmasligi kerak" })
  limit: number = 10

  @ApiProperty({
    example: true,
    required: false,
    description: "Faol bo‘yicha filter",
  })
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined
      ? undefined
      : typeof value === "string"
        ? value === "true"
        : Boolean(value)
  )
  @IsBoolean({ message: "isActive qiymati boolean bo'lishi kerak" })
  isActive?: boolean
}
