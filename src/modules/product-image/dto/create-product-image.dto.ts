import { ApiProperty } from "@nestjs/swagger"
import { IsUrl, IsOptional, IsString, IsInt, Min } from "class-validator"

export class CreateProductImageDto {
  @ApiProperty({ example: "https://cdn.example.com/image.jpg" })
  @IsUrl({}, { message: "Must be a valid URL" })
  url: string

  @ApiProperty({ example: "Front view of product", required: false })
  @IsOptional()
  @IsString()
  altText?: string

  @ApiProperty({ example: 1, description: "Display order", required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number
}
