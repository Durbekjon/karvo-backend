import { ApiProperty } from "@nestjs/swagger"
import { Subcategory } from "src/modules/subcategory/entities/subcategory.entity"
import { PrimaryGeneratedColumn, Column, ManyToOne, Entity } from "typeorm"

@Entity()
export class SubcategoryTranslation {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ example: "en" })
  @Column()
  lang: string

  @ApiProperty({ example: "Smartphones" })
  @Column()
  name: string

  @ManyToOne(() => Subcategory, (sub) => sub.translations, {
    onDelete: "CASCADE",
  })
  subcategory: Subcategory
}
