import { ApiProperty } from "@nestjs/swagger"

export class SellerProductDto {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Product ID",
  })
  id: string

  @ApiProperty({
    example: "G535 Lightspeed Wireless Gaming Headset",
    description: "Mahsulot nomi",
  })
  title: string

  @ApiProperty({
    example: "https://ik.imagekit.io/z6k3ktb71/product-image.jpg",
    description: "Mahsulot rasmi URL",
  })
  imageUrl: string

  @ApiProperty({
    example: 1325000,
    description: "Foyda (so'm)",
  })
  profit: number

  @ApiProperty({
    example: 299000,
    description: "Mahsulot narxi (so'm)",
  })
  price: number

  @ApiProperty({
    example: 15,
    description: "Sotilgan miqdor",
  })
  soldQuantity: number

  @ApiProperty({
    example: "https://karvo.uz/product/productId?r=379053",
    description: "Referral havola",
  })
  referralLink: string

  // @ApiProperty({
  //   example: true,
  //   description: "Sorovlarni hudud-z qabul qilish",
  // })
  // acceptRegionalRequests: boolean

  // @ApiProperty({
  //   example: false,
  //   description: "Operatorsiz qabul qilish",
  // })
  // acceptWithoutOperator: boolean

  @ApiProperty({
    example: "2023-12-01T10:00:00Z",
    description: "Qo'shilgan vaqt",
  })
  createdAt: Date
}
