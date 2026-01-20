import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Req,
  Put,
  UseGuards,
  Query,
} from "@nestjs/common"
import { ClientService } from "./client.service"
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"
import { JwtAuthGuard } from "@modules/auth/guards/jwt-auth.guard"
import { I18nLang } from "nestjs-i18n"
import { AuthenticatedRequest } from "src/types/AuthentificatedRequest"
import { UpdateAddressDto } from "@modules/address/dto/update-address.dto"
import { Client } from "./entities/client.entity"
import { ClientResponseDto } from "./dto/client-responce.dto"
import { AddressResponseDto } from "@modules/address/dto/address-responce.dto"
import { SaveAddressDto } from "@modules/address/dto/save-address.dto"
import { Lang } from "@modules/address/region.constants"
import { RoleGuard } from "src/guards/role.guard"
import { Role } from "src/types/Role"
import { Roles } from "src/common/decorators/roles.decorator"
import { ClientDetailsDto } from "./dto/client-details.dto"
import { PaginationDto } from "./dto/pagination.dto"
import {
  AdminClientsListDto,
  AdminClientsListResponseDto,
} from "./dto/admin-clients-list.dto"
@ApiTags("Client")
@ApiBearerAuth("access-token") // TEMPORARILY DISABLED
@UseGuards(JwtAuthGuard, RoleGuard) // TEMPORARILY DISABLED
@Roles(Role.CLIENT, Role.ADMIN, Role.OPERATOR)
@Controller("client")
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Get()
  @ApiOperation({ summary: "Get client orders" })
  @ApiResponse({
    status: 200,
    description: "Client orders returned successfully",
    type: ClientResponseDto,
  })
  getClientOrders(@Req() req: AuthenticatedRequest, @I18nLang() lang: string) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const user = {
      id: req.user?.userId || "00000000-0000-0000-0000-000000000000",
    }
    return this.clientService.getClientOrders(user, lang)
  }

  @Post("addresses")
  @ApiOperation({
    summary: "Create a new address for the authenticated client",
  })
  @ApiResponse({
    status: 201,
    description: "Address successfully created",
    type: AddressResponseDto,
  })
  @ApiResponse({ status: 404, description: "Client not found" })
  async createAddress(
    @Req() req: AuthenticatedRequest,
    @Body() dto: SaveAddressDto
  ): Promise<any> {
    // todo: fix this
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const user = {
      id: req.user?.userId || "00000000-0000-0000-0000-000000000000",
    }
    return this.clientService.createAddress(user, dto)
  }

  @Get("addresses")
  @ApiOperation({ summary: "Get client addresses" })
  @ApiResponse({
    status: 200,
    description: "List of client addresses returned successfully",
    type: ClientResponseDto,
  })
  getClientAddresses(@Req() req: AuthenticatedRequest) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const user = {
      id: req.user?.userId || "00000000-0000-0000-0000-000000000000",
    }
    return this.clientService.getClientAddresses(user)
  }
  @Get("addresses/:addressId")
  @ApiOperation({ summary: "Get Client address" })
  @ApiParam({ name: "addressId", description: "ID of the address to update" })
  @ApiResponse({
    status: 200,
    description: "Address updated or created successfully",
    type: ClientResponseDto,
  })
  @ApiResponse({ status: 404, description: "Client or address not found" })
  getClientAddressById(
    @Req() req: AuthenticatedRequest,
    @Param("addressId") addressId: string,

    @I18nLang() lang: Lang
  ) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const user = {
      id: req.user?.userId || "00000000-0000-0000-0000-000000000000",
    }
    return this.clientService.getClientAddressById(user, addressId)
  }

  @Put("addresses/:addressId")
  @ApiOperation({ summary: "Update or create a client address" })
  @ApiParam({ name: "addressId", description: "ID of the address to update" })
  @ApiBody({ type: UpdateAddressDto })
  @ApiResponse({
    status: 200,
    description: "Address updated or created successfully",
    type: ClientResponseDto,
  })
  @ApiResponse({ status: 404, description: "Client or address not found" })
  updateClientAddress(
    @Req() req: AuthenticatedRequest,
    @Param("addressId") addressId: string,
    @Body() dto: UpdateAddressDto,
    @I18nLang() lang: Lang
  ) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const user = {
      id: req.user?.userId || "00000000-0000-0000-0000-000000000000",
    }
    return this.clientService.updateAddress(user, addressId, dto, lang)
  }

  @Delete("addresses/:addressId")
  @ApiOperation({ summary: "Delete a client address" })
  @ApiParam({ name: "addressId", description: "ID of the address to delete" })
  @ApiResponse({ status: 200, description: "Address deleted successfully" })
  @ApiResponse({ status: 404, description: "Client or address not found" })
  deleteClientAddress(
    @Req() req: AuthenticatedRequest,
    @Param("addressId") addressId: string
  ) {
    // TEMPORARILY DISABLED - use dummy user ID for testing
    const user = {
      id: req.user?.userId,
    }
    return this.clientService.deleteAddress(user, addressId)
  }

  @Get(":clientId/details")
  @ApiOperation({ summary: "Get client details with paginated orders" })
  @ApiParam({ name: "clientId", description: "ID of the client" })
  @ApiResponse({
    status: 200,
    description: "Client details returned successfully",
    type: ClientDetailsDto,
  })
  @ApiResponse({ status: 404, description: "Client not found" })
  getClientDetails(
    @Param("clientId") clientId: string,
    @I18nLang() lang: string,
    @Query() pagination: PaginationDto,
    @Req() req: AuthenticatedRequest
  ) {
    const user = {
      id: req.user?.userId,
      role: req.user?.role,
    }
    return this.clientService.getClientDetails(clientId, lang, pagination, user)
  }

  @Get("admin/list")
  @Roles(Role.ADMIN, Role.OPERATOR)
  @ApiOperation({
    summary: "Get all clients list for admin with pagination and search",
  })
  @ApiResponse({
    status: 200,
    description: "Clients list returned successfully",
    type: AdminClientsListResponseDto,
  })
  getAdminClientsList(
    @Query() dto: AdminClientsListDto,
    @Req() req: AuthenticatedRequest
  ) {
    const user = {
      id: req.user?.userId,
      role: req.user?.role,
    }
    return this.clientService.getAdminClientsList(dto, user)
  }
}
