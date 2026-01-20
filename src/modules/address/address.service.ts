import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Address } from "./entities/address.entity"
import { SaveAddressDto } from "./dto/save-address.dto"
import { findRegionById, regionsFor, type Lang } from "./region.constants"
import { UpdateAddressDto } from "./dto/update-address.dto"

@Injectable()
export class AddressService {
  constructor(
    @InjectRepository(Address) private readonly addrRepo: Repository<Address>
  ) {}

  listRegions(lang: Lang = "uz") {
    return regionsFor(lang) // [{id, name}]
  }

  async save(clientId: string, dto: SaveAddressDto, lang: Lang = "uz") {
    const region = findRegionById(Number(dto.regionId))
    if (!region) throw new NotFoundException("Region not found")

    const a = this.addrRepo.create({
      city: region.name[lang] ?? region.name.uz,
      regionId: dto.regionId,
      isPrimary: true,
      client: { id: clientId },
    })
    return this.addrRepo.save(a)
  }

  async update(
    addressId: string,
    clientId: string,
    dto: UpdateAddressDto,
    lang: Lang = "uz"
  ) {
    const address = await this.addrRepo.findOne({
      where: { id: addressId, client: { id: clientId } },
    })
    if (!address) throw new NotFoundException("Address not found")

    if (dto.regionId && dto.regionId !== address.regionId) {
      const region = findRegionById(Number(dto.regionId))
      if (!region) throw new NotFoundException("Region not found")
      address.city = region.name[lang] ?? region.name.uz
      address.regionId = dto.regionId
    }

    return this.addrRepo.save(address)
  }

  async delete(addressId: string, clientId: string) {
    const address = await this.addrRepo.findOne({
      where: { id: addressId, client: { id: clientId } },
    })
    if (!address) throw new NotFoundException("Address not found")

    // soft delete
    address.isActive = false
    await this.addrRepo.save(address)
    return { message: "Address deleted successfully" }
  }
}
