import { ApiProperty } from "@nestjs/swagger"
import { Product } from "src/modules/product/entities/product.entity"
import {
  Entity,
  Unique,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
} from "typeorm"

@Entity()
@Unique(["lang", "product"]) // or category, etc.
export class ProductTranslation {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ example: "en" })
  @Column()
  lang: string

  @ApiProperty({ example: "iPhone 14 Pro" })
  @Column()
  title: string

  @ApiProperty({ example: "Latest Apple smartphone" })
  @Column({ nullable: true })
  description: string

  @ManyToOne(() => Product, (p) => p.translations, { onDelete: "CASCADE" })
  product: Product
}
