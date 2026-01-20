import { Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm"
import { ApiProperty } from "@nestjs/swagger"
import { OrderItem } from "src/modules/order-item/entities/order-item.entity"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"

@Entity()
export class OrderItemProperty {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => OrderItem, (item) => item.properties, {
    onDelete: "CASCADE",
  })
  orderItem: OrderItem

  @ManyToOne(() => PropertyValue)
  value: PropertyValue
}
