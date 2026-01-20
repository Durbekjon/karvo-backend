import { Injectable } from "@nestjs/common"
import { CreateOrderItemPropertyDto } from "./dto/create-order-item-property.dto"
import { UpdateOrderItemPropertyDto } from "./dto/update-order-item-property.dto"

@Injectable()
export class OrderItemPropertyService {
  create(createOrderItemPropertyDto: CreateOrderItemPropertyDto) {
    return "This action adds a new orderItemProperty"
  }

  findAll() {
    return `This action returns all orderItemProperty`
  }

  findOne(id: number) {
    return `This action returns a #${id} orderItemProperty`
  }

  update(id: number, updateOrderItemPropertyDto: UpdateOrderItemPropertyDto) {
    return `This action updates a #${id} orderItemProperty`
  }

  remove(id: number) {
    return `This action removes a #${id} orderItemProperty`
  }
}
