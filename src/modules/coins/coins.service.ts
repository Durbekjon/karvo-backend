import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Seller } from "@modules/seller/entities/seller.entity"

@Injectable()
export class CoinsService {
  constructor(
    @InjectRepository(Seller)
    private readonly sellerRepository: Repository<Seller>
  ) {}

  async setSellerCoins(sellerId: string, coins: number): Promise<Seller> {
    const seller = await this.sellerRepository.findOne({
      where: { id: sellerId },
      relations: ["user"],
    })
    if (!seller) throw new NotFoundException("Seller not found")
    seller.coins = Math.max(0, Math.floor(coins))
    return this.sellerRepository.save(seller)
  }

  async getTopSellersByCoins(limit: number = 10): Promise<Seller[]> {
    return this.sellerRepository.find({
      order: { coins: "DESC", createdAt: "DESC" },
      take: Math.max(1, Math.min(100, Math.floor(limit))),
      relations: ["user"],
    })
  }
}
