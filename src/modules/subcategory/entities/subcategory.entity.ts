import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  JoinTable,
  ManyToMany,
} from "typeorm"
import { Category } from "@modules/category/entities/category.entity"
import { Property } from "src/modules/property/entities/property.entity"
import { Product } from "src/modules/product/entities/product.entity"
import { ApiProperty } from "@nestjs/swagger"
import { SubcategoryTranslation } from "src/modules/subcategory-translation/entities/subcategory-translation.entity"

@Entity()
export class Subcategory {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  //
  @ManyToOne(() => Category, (category) => category.subcategories, {
    onDelete: "CASCADE",
  })
  category: Category

  @OneToMany(() => Product, (product) => product.subcategory)
  products: Product[]

  @ManyToMany(() => Property, { cascade: true })
  @JoinTable()
  properties: Property[]

  @OneToMany(() => SubcategoryTranslation, (t) => t.subcategory, {
    cascade: true,
  })
  translations: SubcategoryTranslation[]
}
