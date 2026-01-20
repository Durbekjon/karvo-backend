import { Module } from "@nestjs/common"
import { PropertyService } from "./property.service"
import { PropertyController } from "./property.controller"
import { Type } from "class-transformer"
import { TypeOrmModule } from "@nestjs/typeorm"
import { Property } from "./entities/property.entity"

@Module({
  controllers: [PropertyController],
  providers: [PropertyService],
  imports: [TypeOrmModule.forFeature([Property])],
})
export class PropertyModule {}
