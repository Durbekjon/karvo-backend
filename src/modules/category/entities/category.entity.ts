import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import { ApiProperty } from "@nestjs/swagger"
import { Subcategory } from "@modules/subcategory/entities/subcategory.entity"
import { CategoryTranslation } from "@modules/category-translation/entities/category-translation.entity"
import { Product } from "@modules/product/entities/product.entity"

@Entity()
export class Category {
  @ApiProperty({ example: "" })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ example: "" })
  @Column({ nullable: true })
  iconUrl: string

  @OneToMany(() => CategoryTranslation, (t:any) => t.category, {
    cascade: true,
  })
  translations: CategoryTranslation[]

  @OneToMany(() => Subcategory, (s) => s.category, {
    cascade: true,
  })
  subcategories: Subcategory[]

  @OneToMany(() => Product, (product) => product.subcategory)
  products: Product[]
}
