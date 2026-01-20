import { ApiProperty } from "@nestjs/swagger"
import { Property } from "src/modules/property/entities/property.entity"
import { PrimaryGeneratedColumn, Column, ManyToOne, Entity } from "typeorm"
@Entity()
export class PropertyTranslation {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty()
  @Column()
  lang: string

  @ApiProperty()
  @Column()
  name: string

  @ManyToOne(() => Property, (p) => p.translations, { onDelete: "CASCADE" })
  property: Property
}
