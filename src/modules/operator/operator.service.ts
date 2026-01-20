import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Operator } from "./entities/operator.entity"

@Injectable()
export class OperatorService {
  constructor(
    @InjectRepository(Operator)
    private readonly repo: Repository<Operator>
  ) {}

  async getMyBalance(
    userId: string
  ): Promise<{ balance: number; coin: number; id: string }> {
    const op = await this.repo.findOne({ where: { user: { id: userId } } })
    if (!op) throw new NotFoundException("Operator not found")
    return { id: op.id, balance: Number(op.balance), coin: Number(op.coin) }
  }

  async getMyInformation(userId: string) {
    const op = await this.repo.findOne({ where: { user: { id: userId } } })
    if (!op) throw new NotFoundException("Operator not found")
    const res = {
      ...op,
      user: {
        id: op.user.id,
        name: op.user.name,
      },
    }
    return res
  }

  async updateBalance(userId: string, amount: number): Promise<{ id: string, balance: number }> {
    const op = await this.repo.findOne({
      where: { user: { id: userId } },
      relations: ["user"],
    })
    if (!op) throw new NotFoundException("Operator not found")
    op.balance = Number(amount)
    const updated = await this.repo.save(op)
    return { id: updated.id, balance: Number(updated.balance) }
  }
}
