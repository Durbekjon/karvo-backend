import { ApiProperty } from "@nestjs/swagger"

export class OrderBuyerDto {
  userId?:string
  clientId?:string
  @ApiProperty({ example: "John Smith" })
  name: string

  @ApiProperty({ example: "+998 99 842 79 79", required: false })
  phone?: string

  @ApiProperty({ example: "@johnsmith", required: false })
  telegram?: string
}

export class OrderItemRowDto {
  @ApiProperty({ example: "Razer BlackShark V2 Gaming Headset" })
  title: string

  @ApiProperty({ example: 1 })
  quantity: number

  @ApiProperty({ example: 1050000 })
  price: number

  @ApiProperty({ example: "#123456", required: false })
  streamCode?: string | null
}

export class OrderTotalsDto {
  @ApiProperty({ example: 6 })
  totalItems: number

  @ApiProperty({ example: 10500000 })
  itemsAmount: number

  @ApiProperty({ example: 0 })
  deliveryPrice: number

  @ApiProperty({ example: 0 })
  discountAmount: number

  @ApiProperty({ example: 10500000 })
  finalAmount: number
}

export class OrderDetailResponseDto {
  @ApiProperty({ example: "26678" })
  orderNumber?: string

  @ApiProperty({ example: "2025-06-16T12:00:00.000Z" })
  createdAt: string

  @ApiProperty({ example: "pending" })
  status: string

  @ApiProperty({ type: OrderBuyerDto })
  buyer: OrderBuyerDto

  @ApiProperty({ type: [OrderItemRowDto] })
  items: OrderItemRowDto[]

  @ApiProperty({ type: OrderTotalsDto })
  totals: OrderTotalsDto

  @ApiProperty({ example: "Customer requested express delivery", required: false })
  comment?: string

  @ApiProperty({description: "Delivery address"})
  deliveryAddress: any

  @ApiProperty({description: "Operator"})
  operator?: any
}
