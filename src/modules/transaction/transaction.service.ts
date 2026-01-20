import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  OnModuleInit,
  NotFoundException,
} from "@nestjs/common"
import { TranslatableException } from "@/utils/exception"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository, ILike } from "typeorm"
import {
  WithdrawRequest,
  WithdrawStatus,
} from "./entities/withdraw-request.entity"
import { Transaction, TransactionCategory } from "./entities/transaction.entity"
import { CreateWithdrawDto } from "./dto/create-withdraw.dto"
import { WithdrawListQueryDto, ListQueryDto } from "./dto/query.dto"
import { Seller } from "@modules/seller/entities/seller.entity"
import { User } from "@modules/user/entities/user.entity"

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date)
}

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(WithdrawRequest)
    private readonly withdrawRepo: Repository<WithdrawRequest>,
    @InjectRepository(Transaction)
    private readonly txRepo: Repository<Transaction>,
    @InjectRepository(Seller)
    private readonly sellerRepo: Repository<Seller>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>
  ) {}

  async createWithdraw(userId: string, dto: CreateWithdrawDto) {
    const seller = await this.sellerRepo.findOne({
      where: { user: { id: userId } },
    })
    if (!seller)
      throw new TranslatableException("errors.seller.not_found", null, 403)
    if (seller.balance < dto.amount)
      throw new TranslatableException(
        "errors.seller.balance_insufficient",
        null,
        400
      )

    const entity = this.withdrawRepo.create({
      seller,
      cardNumber: dto.cardNumber,
      amount: dto.amount,
      status: WithdrawStatus.PENDING,
    })
    const saved = await this.withdrawRepo.save(entity)
    return {
      id: saved.id,
      sellerInfo: {
        id: seller.id,
        name: seller.user?.name,
        phone: seller.user?.phone,
      },
      amount: saved.amount,
      status: saved.status,
      dateTime: formatDateTime(saved.createdAt),
    }
  }

  async getWithdrawsBySellerId(sellerId: string) {
    const seller = await this.sellerRepo.findOne({
      where: { id: sellerId },
      relations: ["user"],
    })
    if (!seller)
      throw new TranslatableException("errors.seller.not_found", null, 404)

    const withdrawals = await this.withdrawRepo.find({
      where: { seller: { id: sellerId } },
      relations: ["seller", "seller.user"],
      order: { createdAt: "DESC" },
    })

    return {
      sellerInfo: {
        id: seller.id,
        name: seller.user?.name,
        phone: seller.user?.phone,
        balance: Number(seller.balance) || 0,
      },
      withdrawals: withdrawals.map((wr) => ({
        id: wr.id,
        amount: Number(wr.amount),
        cardNumber: wr.cardNumber,
        status: wr.status,
        dateTime: formatDateTime(wr.createdAt),
      })),
    }
  }

  async listWithdraws(
    query: WithdrawListQueryDto,
    user?: { userId: string; role: any }
  ) {
    const { page = 1, limit = 10, search, status, order = "DESC" } = query
    const where: any = {}
    if (status) where.status = status
    if (search) where.seller = { user: { name: ILike(`%${search}%`) } }

    // If role is SELLER, scope to that seller only
    if (user?.role === "seller" || user?.role === "SELLER") {
      const seller = await this.sellerRepo.findOne({
        where: { user: { id: user.userId } },
      })
      if (seller) where.seller = { ...(where.seller || {}), id: seller.id }
    }

    const [items, total] = await this.withdrawRepo.findAndCount({
      relations: ["seller", "seller.user"],
      where,
      order: { createdAt: order },
      skip: (page - 1) * limit,
      take: limit,
    })

    return {
      data: items.map((w) => ({
        id: w.id,
        sellerInfo: {
          id: w.seller.id,
          name: w.seller.user?.name,
          phone: w.seller.user?.phone,
        },
        amount: w.amount,
        cardNumber: w.cardNumber,
        status: w.status,
        dateTime: formatDateTime(w.createdAt),
      })),
      total,
    }
  }

  async listHistory(query: ListQueryDto, user?: { userId: string; role: any }) {
    const { page = 1, limit = 10, search, order = "DESC" } = query
    const where: any = {}
    if (search) where.seller = { user: { name: ILike(`%${search}%`) } }

    // If role is SELLER, scope to that seller only
    if (user?.role === "seller" || user?.role === "SELLER") {
      const seller = await this.sellerRepo.findOne({
        where: { user: { id: user.userId } },
      })
      if (seller) where.seller = { ...(where.seller || {}), id: seller.id }
    }

    const [items, total] = await this.txRepo.findAndCount({
      relations: ["seller", "seller.user"],
      where,
      order: { createdAt: order },
      skip: (page - 1) * limit,
      take: limit,
    })

    return {
      data: items.map((t) => ({
        id: t.id,
        sellerInfo: {
          id: t.seller.id,
          name: t.seller.user?.name,
          phone: t.seller.user?.phone,
        },
        amount: t.amount,
        category: t.category,
        dateTime: formatDateTime(t.createdAt),
      })),
      total,
    }
  }

  async updateWithdrawStatus(id: string, status: "completed" | "rejected") {
    const wr = await this.withdrawRepo.findOne({
      where: { id },
      relations: ["seller", "seller.user"],
    })
    if (!wr)
      throw new TranslatableException(
        "errors.resource_not_found",
        { resource: "Withdraw request" },
        404
      )
    if (wr.status !== WithdrawStatus.PENDING) {
      throw new TranslatableException(
        "errors.transaction.withdraw_already_processed",
        null,
        400
      )
    }

    if (status === "completed") {
      // decrement seller balance
      const seller = await this.sellerRepo.findOne({
        where: { id: wr.seller.id },
      })
      if (!seller)
        throw new TranslatableException("errors.seller.not_found", null, 404)
      const newBalance = Number(seller.balance) - Number(wr.amount)
      if (newBalance < 0)
        throw new TranslatableException(
          "errors.transaction.insufficient_balance",
          null,
          400
        )
      seller.balance = newBalance as any
      await this.sellerRepo.save(seller)

      // Optionally add transaction record as outcome
      const tx = this.txRepo.create({
        seller,
        amount: wr.amount,
        category: TransactionCategory.OUTCOME,
      })
      await this.txRepo.save(tx)
    }

    wr.status =
      status === "completed"
        ? WithdrawStatus.COMPLETED
        : WithdrawStatus.REJECTED
    await this.withdrawRepo.save(wr)
    return { id: wr.id, status: wr.status }
  }
}
