import { Injectable } from "@nestjs/common"
import { CreateCartItemPropertyDto } from "./dto/create-cart-item-property.dto"
import { UpdateCartItemPropertyDto } from "./dto/update-cart-item-property.dto"

@Injectable()
export class CartItemPropertyService {
  create(createCartItemPropertyDto: CreateCartItemPropertyDto) {
    return "This action adds a new cartItemProperty"
  }

  findAll() {
    return `This action returns all cartItemProperty`
  }

  findOne(id: number) {
    return `This action returns a #${id} cartItemProperty`
  }

  update(id: number, updateCartItemPropertyDto: UpdateCartItemPropertyDto) {
    return `This action updates a #${id} cartItemProperty`
  }

  remove(id: number) {
    return `This action removes a #${id} cartItemProperty`
  }
}
