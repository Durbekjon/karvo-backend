import { CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm"
import { Product } from "./product.entity"
import { Seller } from "@/modules/seller/entities/seller.entity"

@Entity("product_sellers")
export class ProductSeller {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Product, (product) => product.productSellers, {
    onDelete: "CASCADE",
  })
  product: Product

  @ManyToOne(() => Seller, (seller) => seller.productSellers, {
    onDelete: "CASCADE",
  })
  seller: Seller

  @Index()
  @CreateDateColumn()
  createdAt: Date
}
