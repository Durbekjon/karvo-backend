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
import { CartItemPropertyService } from "./cart-item-property.service"
import { CreateCartItemPropertyDto } from "./dto/create-cart-item-property.dto"
import { UpdateCartItemPropertyDto } from "./dto/update-cart-item-property.dto"

@ApiExcludeController()
@Controller("cart-item-property")
export class CartItemPropertyController {
  constructor(
    private readonly cartItemPropertyService: CartItemPropertyService
  ) {}

  @Post()
  create(@Body() createCartItemPropertyDto: CreateCartItemPropertyDto) {
    return this.cartItemPropertyService.create(createCartItemPropertyDto)
  }

  @Get()
  findAll() {
    return this.cartItemPropertyService.findAll()
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.cartItemPropertyService.findOne(+id)
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateCartItemPropertyDto: UpdateCartItemPropertyDto
  ) {
    return this.cartItemPropertyService.update(+id, updateCartItemPropertyDto)
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.cartItemPropertyService.remove(+id)
  }
}
