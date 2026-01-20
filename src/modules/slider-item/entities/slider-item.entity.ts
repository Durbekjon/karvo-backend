import { ApiProperty } from "@nestjs/swagger"
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm"
import { Product } from "src/modules/product/entities/product.entity"
import { ImageContainer } from "src/common/services/image-deletion.service"
import { DirectImageMixin } from "src/common/mixins/image.mixin"

@Entity()
export class SliderItem implements ImageContainer {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ required: false })
  @Column({ nullable: true })
  desktopImage?: string

  @ApiProperty({ required: false })
  @Column({ nullable: true })
  tabletImage?: string

  @ApiProperty({ required: false })
  @Column({ nullable: true })
  mobileImage?: string

  @ApiProperty({ required: false })
  @Column({ nullable: true })
  title?: string

  @ApiProperty({ required: false })
  @Column({ nullable: true })
  subtitle?: string

  @ApiProperty({ required: false })
  @Column({ nullable: true })
  linkUrl?: string

  @ApiProperty()
  @Column({ default: 0 })
  sortOrder: number

  @ApiProperty({ type: () => Product, required: false })
  @ManyToOne(() => Product, { nullable: true, onDelete: "SET NULL" })
  product?: Product | null

  /**
   * Extract image URLs from slider item entity
   * Implements ImageContainer interface for automatic image deletion
   */
  getImageUrls(): string[] {
    return DirectImageMixin.getImageUrls(this)
  }
}
