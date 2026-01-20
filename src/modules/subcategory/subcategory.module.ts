import { Module } from "@nestjs/common"
import { SubcategoryService } from "./subcategory.service"
import { SubcategoryController } from "./subcategory.controller"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Subcategory } from "./entities/subcategory.entity"
import { UserService } from "@modules/user/user.service"
import { UserModule } from "@modules/user/user.module"

@Module({
  controllers: [SubcategoryController],
  providers: [SubcategoryService],
  imports: [TypeOrmModule.forFeature([Subcategory]), UserModule],
  exports: [SubcategoryService, TypeOrmModule.forFeature([Subcategory])],
})
export class SubcategoryModule {}
