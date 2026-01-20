import { ApiProperty } from "@nestjs/swagger"

export class ImageResponseDto {
  @ApiProperty({
    description: "The URL of the uploaded image",
    example: "https://example.com/path/to/image.jpg",
  })
  url: string
}
