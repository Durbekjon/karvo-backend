import { ApiProperty } from "@nestjs/swagger"
import { Column, Entity, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm"

@Entity()
export class Lang {
  @ApiProperty({ example: "" })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ example: "uz" })
  @Column({ nullable: false, unique: true })
  lang: string
}
