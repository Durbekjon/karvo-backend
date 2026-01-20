import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RoleGuard } from '@/guards/role.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { Role } from '@/types/Role';
import { UpdateSettingsDto } from "./dto/update.dto"
import { Settings } from "./entities/settings.entity"

@ApiTags("Settings")
@Controller("settings")
@ApiBearerAuth("access-token")
@UseGuards(JwtAuthGuard, RoleGuard)
export class SettingsController {
  constructor(private readonly service: SettingsService) { }
  
  @Get("delivery-price")
  @ApiOperation({
    summary: "Get delivery price",
    description: "Returns the delivery fee.",
  })
  @ApiResponse({ status: 200, description: "Delivery price returned successfully.", type: Settings })
  getDeliveryPrice() {
    return this.service.getDeliveryPrice()
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: "Get current settings",
    description: "Returns the current settings, including operator fee.",
  })
  @ApiResponse({
    status: 200,
    description: "Current settings returned successfully.",
    type: Settings,
  })
  getSettings() {
    return this.service.getOperatorFee()
  }

  @Patch()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: "Update settings",
    description: "Update the operator fee in the settings.",
  })
  @ApiResponse({
    status: 200,
    description: "Settings updated successfully.",
    type: Settings,
  })
  updateSettings(@Body() body: UpdateSettingsDto) {
    return this.service.updateOperatorFee(body)
  }
}
