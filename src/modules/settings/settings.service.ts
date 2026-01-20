import { Injectable, Logger } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Settings } from "./entities/settings.entity"
import { UpdateSettingsDto } from "./dto/update.dto"

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name)
  constructor(
    @InjectRepository(Settings)
    private readonly repo: Repository<Settings>
  ) {}

  async ensureSingleton(): Promise<Settings> {
    let settings = await this.repo.findOne({ where: { id: 1 } })
    if (!settings) {
      this.logger.log("Creating default Settings row with id=1")
      settings = this.repo.create({
        id: 1,
        operatorFee: 5000,
        deliveryPrice: 0,
      })
      await this.repo.save(settings)
    }
    return settings
  }

  async get(): Promise<Settings> {
    return (
      (await this.repo.findOne({ where: { id: 1 } })) || this.ensureSingleton()
    )
  }

  async updateOperatorFee(body: UpdateSettingsDto): Promise<Settings> {
    const settings = await this.get()
    if (typeof body.amount === "number") {
      settings.operatorFee = Math.max(0, body.amount)
    }
    if (typeof body.deliveryPrice === "number") {
      settings.deliveryPrice = Math.max(0, body.deliveryPrice)
    }
    return this.repo.save(settings)
  }

  async getOperatorFee(): Promise<Settings> {
    return this.ensureSingleton()
  }

  async getDeliveryPrice(): Promise<{ deliveryPrice: number }> {
    const settings = await this.ensureSingleton()
    return { deliveryPrice: Number(settings.deliveryPrice || 0) }
  }
}
