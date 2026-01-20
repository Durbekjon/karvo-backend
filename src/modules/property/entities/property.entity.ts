import { Subcategory } from "src/modules/subcategory/entities/subcategory.entity"

export enum PropertyInputType {
  DROPDOWN = "DROPDOWN",
  CHECKBOX = "CHECKBOX",
  RADIO = "RADIO",
  TEXT = "TEXT",
  NUMBER = "NUMBER",
  SELECT = "SELECT",
}
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from "typeorm"
import { PropertyValue } from "src/modules/property-value/entities/property-value.entity"

import { PropertyTranslation } from "src/modules/property-translation/entities/property-translation.entity"

@Entity()
export class Property {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ManyToOne(() => Subcategory, (s) => s.properties, { onDelete: "CASCADE" })
  subcategory: Subcategory

  @Column({ type: "enum", enum: PropertyInputType })
  inputType: PropertyInputType

  @Column({ default: false })
  deleted?: boolean

  @OneToMany(() => PropertyTranslation, (t) => t.property, {
    cascade: true,
    eager: true,
  })
  translations: PropertyTranslation[]
  @OneToMany(() => PropertyValue, (v) => v.property, {
    cascade: true, // 👈 Add this
    eager: true, // Optional
  })
  values: PropertyValue[]
}
