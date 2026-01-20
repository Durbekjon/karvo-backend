import { Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm"
import { Product } from "src/modules/product/entities/product.entity"
import { Property } from "src/modules/property/entities/property.entity"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"

@Entity()
export class ProductPropertyValue {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Product, (product) => product.propertyValues, {
    onDelete: "CASCADE",
  })
  product: Product

  @ManyToOne(() => Property)
  property: Property

  @ManyToOne(() => PropertyValue)
  value: PropertyValue
}
