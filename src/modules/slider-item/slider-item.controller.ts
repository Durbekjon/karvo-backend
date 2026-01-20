import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from "@nestjs/common"
import { SliderItemService } from "./slider-item.service"
import { CreateSliderItemDto } from "./dto/create-slider-item.dto"
import { UpdateSliderItemDto } from "./dto/update-slider-item.dto"

@Controller("slider-item")
export class SliderItemController {
  constructor(private readonly service: SliderItemService) {}

  @Post()
  create(@Body() dto: CreateSliderItemDto) {
    return this.service.create(dto)
  }

  @Get()
  findAll() {
    return this.service.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id)
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateSliderItemDto) {
    return this.service.update(id, dto)
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.service.remove(id)
  }

  @Post("reorder")
  reorder(@Body() ids: string[]) {
    return this.service.reorder(ids)
  }
}
