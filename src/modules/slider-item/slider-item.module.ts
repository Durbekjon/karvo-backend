import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { SliderItemService } from "./slider-item.service"
import { SliderItemController } from "./slider-item.controller"
import { SliderItem } from "./entities/slider-item.entity"
import { Product } from "src/modules/product/entities/product.entity"
import { ImageUploadModule } from "src/modules/image-upload/image-upload.module"
import { CommonModule } from "../../common/common.module"

@Module({
  imports: [
    ImageUploadModule,
    TypeOrmModule.forFeature([SliderItem, Product]),
    CommonModule,
  ],
  controllers: [SliderItemController],
  providers: [SliderItemService],
})
export class SliderItemModule {}
