import { ApiProperty } from "@nestjs/swagger"
import { CartItem } from "@modules/cart-item/entities/cart-item.entity"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"
import { Entity, PrimaryGeneratedColumn, ManyToOne } from "typeorm"

@Entity()
export class CartItemProperty {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => CartItem, (item) => item.properties, { onDelete: "CASCADE" })
  cartItem: CartItem

  @ManyToOne(() => PropertyValue, { eager: true })
  value: PropertyValue
}
