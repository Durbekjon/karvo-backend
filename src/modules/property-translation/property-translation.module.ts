import { Module } from "@nestjs/common"
import { PropertyTranslationService } from "./property-translation.service"
import { PropertyTranslationController } from "./property-translation.controller"

@Module({
  controllers: [PropertyTranslationController],
  providers: [PropertyTranslationService],
})
export class PropertyTranslationModule {}
