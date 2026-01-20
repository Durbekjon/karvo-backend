import { Module } from "@nestjs/common"
import { PropertyValueTranslationService } from "./property-value-translation.service"
import { PropertyValueTranslationController } from "./property-value-translation.controller"

@Module({
  controllers: [PropertyValueTranslationController],
  providers: [PropertyValueTranslationService],
})
export class PropertyValueTranslationModule {}
