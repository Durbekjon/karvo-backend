import { ApiProperty } from "@nestjs/swagger"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"
import { PrimaryGeneratedColumn, Column, ManyToOne, Entity } from "typeorm"
@Entity()
export class PropertyValueTranslation {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty()
  @Column()
  lang: string

  @ApiProperty()
  @Column()
  value: string

  @ManyToOne(() => PropertyValue, (v) => v.translations, {
    onDelete: "CASCADE",
  })
  propertyValue: PropertyValue
}
