import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from "@nestjs/common"
import { ApiExcludeController } from "@nestjs/swagger"
import { OrderItemPropertyService } from "./order-item-property.service"
import { CreateOrderItemPropertyDto } from "./dto/create-order-item-property.dto"
import { UpdateOrderItemPropertyDto } from "./dto/update-order-item-property.dto"

@ApiExcludeController()
@Controller("order-item-property")
export class OrderItemPropertyController {
  constructor(
    private readonly orderItemPropertyService: OrderItemPropertyService
  ) {}

  @Post()
  create(@Body() createOrderItemPropertyDto: CreateOrderItemPropertyDto) {
    return this.orderItemPropertyService.create(createOrderItemPropertyDto)
  }

  @Get()
  findAll() {
    return this.orderItemPropertyService.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.orderItemPropertyService.findOne(+id)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateOrderItemPropertyDto: UpdateOrderItemPropertyDto
  ) {
    return this.orderItemPropertyService.update(+id, updateOrderItemPropertyDto)
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.orderItemPropertyService.remove(+id)
  }
}
