import { ApiProperty } from "@nestjs/swagger"
import { Category } from "@modules/category/entities/category.entity"
import { PrimaryGeneratedColumn, Column, ManyToOne, Entity } from "typeorm"
import { Lang } from "src/types/Lang"

@Entity()
export class CategoryTranslation {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id?: string

  @ApiProperty()
  @Column()
  lang: Lang

  @ApiProperty()
  @Column()
  name: string

  @ManyToOne(() => Category, (c) => c.translations, { onDelete: "CASCADE" })
  category: Category
}
