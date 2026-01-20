import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { PropertyValueService } from "./property-value.service"
import { PropertyValueController } from "./property-value.controller"
import { PropertyValue } from "./entities/property-value.entity"

@Module({
  imports: [TypeOrmModule.forFeature([PropertyValue])],
  controllers: [PropertyValueController],
  providers: [PropertyValueService],
})
export class PropertyValueModule {}
