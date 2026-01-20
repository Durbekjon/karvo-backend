import { ApiProperty } from "@nestjs/swagger"
import { News } from "@modules/news/entities/news.entity"
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm"
import { Lang } from "src/types/Lang"

@Entity("news_v3_translations")
export class NewsTranslation {
  @ApiProperty()
  @PrimaryGeneratedColumn("uuid")
  id: string

  @ApiProperty({ example: "uz" })
  @Column({
    type: "enum",
    enum: Lang,
  })
  lang: Lang

  @ApiProperty({ example: "Yangilik sarlavhasi" })
  @Column({ type: "varchar", length: 255 })
  title: string

  @ApiProperty({ example: "Yangilik tavsifi" })
  @Column({ type: "text" })
  description: string

  @Column({ type: "uuid" })
  newsId: string

  @ManyToOne(() => News, (news) => news.translations, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "newsId" })
  news: News
}
