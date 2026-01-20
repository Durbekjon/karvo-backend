import {
  Controller,
  Get,
  Post,
  Delete,
  BadRequestException,
  ParseUUIDPipe,
  Req,
  // UseGuards,
  Put,
  Body,
  Param,
  UseGuards,
} from "@nestjs/common"
import { CartService } from "./cart.service"
// import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import { AddToCartDto } from "./dto/create-cart.dto"
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from "@nestjs/swagger"
import { CartResponseDto } from "./dto/cart.dto"
// import { RoleGuard } from "src/guards/role.guard"
import { Roles } from "src/common/decorators/roles.decorator"
import { Role } from "src/types/Role"
import { I18nLang } from "nestjs-i18n"
import { Lang } from "src/types/Lang"
import { SyncCartDto } from "@modules/cart-item/dto/sync-cart-item.dto"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { RoleGuard } from "src/guards/role.guard"
import { QuantityDto } from "./dto/quantity.dto"

@ApiTags("Cart")
@ApiBearerAuth("access-token") // TEMPORARILY DISABLED
@UseGuards(JwtAuthGuard, RoleGuard) // TEMPORARILY DISABLED
@Roles(Role.CLIENT) // TEMPORARILY DISABLED // TEMPORARILY DISABLED // TEMPORARILY DISABLED // TEMPORARILY DISABLED
@Controller("cart")
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: "Get current user's cart with all items" })
  @ApiResponse({
    status: 200,
    description: "User cart returned successfully",
    type: [CartResponseDto],
  })
  async getCart(@Req() req: AuthenticatedRequest, @I18nLang() lang: Lang) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const userId = req.user?.userId || "00000000-0000-0000-0000-000000000000"
    return this.cartService.getCartByUser(userId, lang)
  }

  @Post("item")
  @ApiOperation({ summary: "Add an item to the cart or update its quantity" })
  @ApiBody({ type: AddToCartDto })
  @ApiResponse({
    status: 201,
    description: "Item added or updated successfully",
  })
  @ApiResponse({ status: 400, description: "Invalid input data" })
  async addItem(@Req() req: AuthenticatedRequest, @Body() dto: AddToCartDto) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const userId = req.user?.userId || "00000000-0000-0000-0000-000000000000"

    if (!dto.productId || !dto.quantity || dto.quantity <= 0) {
      throw new BadRequestException("Invalid productId or quantity")
    }

    return this.cartService.addItem(
      userId,
      dto.productId,
      dto.quantity,
      dto.referralLinkId,
      dto.propertyValueIds ?? []
    )
  }
  @Put("item/:id")
  @Roles(Role.CLIENT)
  @ApiOperation({ summary: "Update quantity of an item in the cart by ID" })
  @ApiParam({ name: "id", description: "Product ID in Cart" })
  @ApiResponse({ status: 200, description: "Item quantity updated successfully" })
  @ApiResponse({ status: 404, description: "Item not found" })
  async updateQuantity(
    @Req() req: AuthenticatedRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() { quantity = 1 }: QuantityDto
  ) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const userId = req.user?.userId || "00000000-0000-0000-0000-000000000000"

    await this.cartService.updateItemQuantity(userId, id, quantity)
    return { message: "Item updated" }
  }
  @Delete("item/:id")
  @Roles(Role.CLIENT)
  @ApiOperation({ summary: "Remove an item from the cart by ID" })
  @ApiParam({ name: "id", description: "Product ID in Cart" })
  @ApiResponse({ status: 200, description: "Item removed successfully" })
  @ApiResponse({ status: 404, description: "Item not found" })
  async removeItem(
    @Req() req: AuthenticatedRequest,
    @Param("id", ParseUUIDPipe) id: string
  ) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const userId = req.user?.userId || "00000000-0000-0000-0000-000000000000"

    await this.cartService.removeItem(userId, id)
    return { message: "Item updated" }
  }

  @Delete()
  @Roles(Role.CLIENT)
  @ApiOperation({ summary: "Clear all items from the cart" })
  @ApiResponse({ status: 200, description: "Cart cleared successfully" })
  async clearCart(@Req() req: AuthenticatedRequest) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const userId = req.user?.userId || "00000000-0000-0000-0000-000000000000"
    await this.cartService.clearCart(userId)
    return { message: "Cart cleared" }
  }

  @Post()
  @ApiOperation({ summary: "Sync local cart with server cart" })
  @ApiResponse({
    status: 201,
    description: "Cart synced successfully",
    type: CartResponseDto,
  })
  async syncCart(
    @Req() req: AuthenticatedRequest,
    @Body() body: SyncCartDto,
    @I18nLang() lang: Lang
  ) {
    const userId = req.user.userId
    return this.cartService.syncCart(userId, body, lang)
  }
}
