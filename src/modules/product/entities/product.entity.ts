import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm"
import { Subcategory } from "src/modules/subcategory/entities/subcategory.entity"
import { ProductPropertyValue } from "src/modules/product-property-value/entities/product-property-value.entity"
import { ProductImage } from "src/modules/product-image/entities/product-image.entity"
import { ProductTranslation } from "src/modules/product-translation/entities/product-translation.entity"
import { Category } from "@modules/category/entities/category.entity"
import { ApiProperty } from "@nestjs/swagger"
import { ImageContainer } from "src/common/services/image-deletion.service"
import { RelatedImageMixin } from "src/common/mixins/image.mixin"
import { ProductSeller } from "./product-seller.entity"

/**
 * Product Status Enum
 */
export enum ProductStatus {
  AVAILABLE = "available", // Mavjud
  OUT_OF_STOCK = "out", // Tugagan
  INACTIVE = "inactive", // Faol emas
  DRAFT = "draft", // Qoralama
}
/**
 * Product Entity - Mahsulot ma'lumotlari
 * Multi-language support bilan
 */
@Entity("products")
export class Product implements ImageContainer {
  @ApiProperty({
    example: "550e8400-e29b-41d4-a716-446655440000",
    description: "Mahsulot unique ID'si",
  })
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({
    example: 1001,
    description: "Mahsulot raqami (auto-increment)",
  })
  @Column("int", {
    generated: "increment",
    unique: true,
  })
  @Index()
  productNumber: number

  @ApiProperty({
    example: 49.99,
    description: "Mahsulot narxi (so'm)",
  })
  @Column("decimal", { precision: 15, scale: 2 })
  price: number

  @ApiProperty({
    example: 39.99,
    description: "Chegirmali narx (ixtiyoriy)",
    required: false,
  })
  @Column("decimal", { precision: 15, scale: 2, nullable: true })
  discountPrice: number | null

  @ApiProperty({
    example: 100,
    description: "Mavjud miqdor",
  })
  @Column("int", { default: 0 })
  @Index()
  quantity: number

  @ApiProperty({
    enum: ProductStatus,
    example: ProductStatus.AVAILABLE,
    description: "Mahsulot holati",
  })
  @Column({
    type: "enum",
    enum: ProductStatus,
    default: ProductStatus.AVAILABLE,
  })
  @Index()
  status: ProductStatus

  @ApiProperty({
    example: true,
    description: "Yangi mahsulotmi",
    default: false,
  })
  @Column("boolean", { default: false })
  @Index()
  isNew: boolean

  @ApiProperty({
    example: true,
    description: "Mashhur mahsulotmi",
    default: false,
  })
  @Column("boolean", { default: false })
  @Index()
  isPopular: boolean

  @ApiProperty({
    example: true,
    description: "Tavsiya etiladigan mahsulotmi",
    default: false,
  })
  @Column("boolean", { default: false })
  @Index()
  isFeatured: boolean

  @ApiProperty({
    example: false,
    description: "Mahsulot arxivlanganmi",
    default: false,
  })
  @Column("boolean", { default: false })
  @Index()
  isArchived: boolean

  @ApiProperty({
    example: 5.0,
    description: "Sotuv uchun komissiya miqdori",
    default: 0,
  })
  @Column("decimal", { precision: 15, scale: 2, default: 0 })
  commissionAmount: number

  @ApiProperty({
    example: 2.0,
    description: "Komissiyadan maksimal chegirma miqdori",
    default: 0,
  })
  @Column("decimal", { precision: 15, scale: 2, default: 0 })
  maxDiscountFromCommission: number

  @ApiProperty({
    example: 4.5,
    description: "O'rtacha reyting (1-5)",
    default: 0,
  })
  @Column("decimal", { precision: 2, scale: 1, default: 0 })
  rating: number

  @ApiProperty({
    example: 150,
    description: "Jami sotilgan miqdor",
    default: 0,
  })
  @Column("int", { default: 0 })
  soldCount: number

  @ApiProperty({
    example: 1250,
    description: "Ko'rishlar soni",
    default: 0,
  })
  @Column("int", { default: 0 })
  viewCount: number

  @ApiProperty({
    example: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    description: "Mahsulot reklama videosi YouTube linki",
    required: false,
  })
  @Column("text", { nullable: true })
  youtubeVideoUrl?: string

  @ApiProperty({
    example: "Summer Sale 2024",
    description: "Mahsulot aksiya (ixtiyoriy)",
    required: false,
  })
  @Column("text", { nullable: true })
  promotion?: string

  // Relationships
  @ApiProperty({
    type: () => Category,
    description: "Mahsulot kategoriyasi",
  })
  @ManyToOne(() => Category, (category) => category.products, {
    onDelete: "SET NULL",
    nullable: true,
  })
  category?: Category

  @ApiProperty({
    type: () => Subcategory,
    description: "Mahsulot subkategoriyasi",
  })
  @ManyToOne(() => Subcategory, (subcategory) => subcategory.products, {
    onDelete: "SET NULL",
    nullable: true,
  })
  subcategory?: Subcategory

  @ApiProperty({
    type: () => [ProductImage],
    description: "Mahsulot rasmlari",
  })
  @OneToMany(() => ProductImage, (image) => image.product, {
    cascade: true,
    orphanedRowAction: "delete",
  })
  images: ProductImage[]

  @ApiProperty({
    type: () => [ProductTranslation],
    description: "Mahsulot tarjimalari",
  })
  @OneToMany(() => ProductTranslation, (translation) => translation.product, {
    cascade: true,
    eager: true,
  })
  translations: ProductTranslation[]

  @ApiProperty({
    type: () => [ProductPropertyValue],
    description: "Mahsulot xususiyatlari",
  })
  @OneToMany(() => ProductPropertyValue, (ppv) => ppv.product, {
    cascade: true,
    eager: true,
    orphanedRowAction: "delete",
  })
  propertyValues: ProductPropertyValue[]

  // Timestamps
  @ApiProperty({ description: "Yaratilgan vaqt" })
  @CreateDateColumn()
  createdAt: Date

  @ApiProperty({ description: "Yangilangan vaqt" })
  @UpdateDateColumn()
  updatedAt: Date

  @OneToMany(() => ProductSeller, (ps) => ps.product, { cascade: true })
  productSellers: ProductSeller[]

  // Virtual fields
  get isAvailable(): boolean {
    return this.status === ProductStatus.AVAILABLE && this.quantity > 0
  }

  get isOutOfStock(): boolean {
    return this.quantity === 0
  }

  get hasDiscount(): boolean {
    return !!this.discountPrice && this.discountPrice < this.price
  }

  get discountPercentage(): number {
    if (!this.hasDiscount) return 0
    return Math.round(((this.price - this.discountPrice!) / this.price) * 100)
  }

  get finalPrice(): number {
    return this.hasDiscount ? this.discountPrice! : this.price
  }

  @ApiProperty({
    example: true,
    description: "Mahsulotda video bormi",
    readOnly: true,
  })
  get hasVideo(): boolean {
    return (
      !!this.youtubeVideoUrl && this.isValidYouTubeUrl(this.youtubeVideoUrl)
    )
  }

  @ApiProperty({
    example: "dQw4w9WgXcQ",
    description: "YouTube video ID",
    readOnly: true,
    nullable: true,
  })
  get youtubeVideoId(): string | null {
    if (!this.youtubeVideoUrl) return null
    return this.extractYouTubeVideoId(this.youtubeVideoUrl)
  }

  @ApiProperty({
    example: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    description: "YouTube embed URL",
    readOnly: true,
    nullable: true,
  })
  get youtubeEmbedUrl(): string | null {
    const videoId = this.youtubeVideoId
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null
  }

  @ApiProperty({
    example: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
    description: "YouTube thumbnail URL",
    readOnly: true,
    nullable: true,
  })
  get youtubeThumbnailUrl(): string | null {
    const videoId = this.youtubeVideoId
    return videoId
      ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      : null
  }

  // Helper methods
  private isValidYouTubeUrl(url: string): boolean {
    const youtubeRegex =
      /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/)|youtu\.be\/)[\w-]+(&[\w=]*)?$/
    return youtubeRegex.test(url)
  }

  private extractYouTubeVideoId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    ]

    for (const pattern of patterns) {
      const match = url.match(pattern)
      if (match && match[1]) {
        return match[1]
      }
    }

    return null
  }

  /**
   * Extract image URLs from product entity
   * Implements ImageContainer interface for automatic image deletion
   */
  getImageUrls(): string[] {
    return RelatedImageMixin.getImageUrls(this, "images")
  }
}
