import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm"
import { Property } from "src/modules/property/entities/property.entity"
import { ApiProperty } from "@nestjs/swagger"
import { PropertyValueTranslation } from "src/modules/property-value-translation/entities/property-value-translation.entity"

@Entity()
export class PropertyValue {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ type: () => Property })
  @ManyToOne(() => Property, (p) => p.values, { onDelete: "CASCADE" })
  property: Property

  @ApiProperty({ type: () => [PropertyValueTranslation] })
  @OneToMany(() => PropertyValueTranslation, (t) => t.propertyValue, {
    cascade: true,
    eager: true,
  })
  translations: PropertyValueTranslation[]
}
