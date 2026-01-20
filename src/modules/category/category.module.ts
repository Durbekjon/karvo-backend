import { Module } from "@nestjs/common"
import { CategoryService } from "./category.service"
import { CategoryController } from "./category.controller"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Category } from "./entities/category.entity"
import { UserModule } from "@modules/user/user.module"
import { CommonModule } from "@common/common.module"

@Module({
  controllers: [CategoryController],
  providers: [CategoryService],
  imports: [TypeOrmModule.forFeature([Category]), UserModule, CommonModule],
})
export class CategoryModule {}
