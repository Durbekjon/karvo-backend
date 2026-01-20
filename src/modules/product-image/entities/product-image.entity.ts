import { ApiProperty } from "@nestjs/swagger"
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm"
import { Product } from "src/modules/product/entities/product.entity"

@Entity()
export class ProductImage {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ example: "https://cdn.example.com/products/image1.jpg" })
  @Column()
  url: string

  @ApiProperty({ example: "Side view of the shoe", required: false })
  @Column({ nullable: true })
  altText?: string

  @ApiProperty({ example: 0, description: "Defines display order" })
  @Column({ default: 0 })
  sortOrder: number

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: "CASCADE",
  })
  product: Product
}
