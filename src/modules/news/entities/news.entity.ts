import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm"
import { NewsTranslation } from "src/modules/news-translation/entities/news-translation.entity"
import { ImageContainer } from "src/common/services/image-deletion.service"
import { DirectImageMixin } from "src/common/mixins/image.mixin"

export enum NewsStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
}

@Entity("news_v3")
export class News implements ImageContainer {
  @PrimaryGeneratedColumn("uuid")
  id: string

  @Column({ type: "varchar", length: 500, nullable: true })
  imageUrl: string

  @Column({
    type: "enum",
    enum: NewsStatus,
    default: NewsStatus.DRAFT,
  })
  status: NewsStatus

  @Column({ type: "timestamp", nullable: true })
  publishedAt: Date | null

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @OneToMany(() => NewsTranslation, (translation) => translation.news, {
    cascade: true,
    eager: true,
  })
  translations: NewsTranslation[]

  /**
   * Extract image URLs from news entity
   * Implements ImageContainer interface for automatic image deletion
   */
  getImageUrls(): string[] {
    return DirectImageMixin.getImageUrls(this)
  }
}
