import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { FindOptionsWhere, Repository } from "typeorm"

import { CreateSystemLogDto, CreateUserLogDto } from "./dto/create-order-log.dto"
import { LogEntity, LogSource } from "./entities/log.entity"
import { Role } from "@/types/Role"
import { TranslatableException } from "@/utils/exception"
import { UpdateCustomUserLogDto } from "./dto/update-order-log.dto"

@Injectable()
export class OrderLogsService {
  constructor(
    @InjectRepository(LogEntity)
    private readonly logRepository: Repository<LogEntity>
  ) {}

  async createSystemLog(payload: CreateSystemLogDto): Promise<LogEntity> {
    const log = this.logRepository.create({
      orderId: payload.orderId,
      category: payload.category,
      action: payload.action ?? null,
      message: payload.message ?? null,
      diff: payload.diff ?? null,
      byUserId: payload.byUserId ?? null,
      source: LogSource.System,
    })

    return this.logRepository.save(log)
  }

  async createUserLog(payload: CreateUserLogDto): Promise<LogEntity> {
    const category =
      typeof payload.category === "string" && payload.category.trim().length > 0
        ? payload.category
        : "user_message"
    const log = this.logRepository.create({
      orderId: payload.orderId,
      category,
      action: payload.action ?? null,
      message: payload.message,
      diff: payload.diff ?? null,
      byUserId: payload.byUserId,
      source: LogSource.User,
    })

    return this.logRepository.save(log)
  }

  async getOrderLogs(
    orderId: string,
    page: number,
    limit: number,
    user: { id: string; role: Role }
  ): Promise<{ data: LogEntity[]; total: number }> {
    if(user.role !== Role.ADMIN && user.role !== Role.OPERATOR) {
      throw new TranslatableException("errors.forbidden", null, 403)
    }
    const safePage = Math.max(page, 1)
    const safeLimit = Math.max(Math.min(limit, 100), 1)
    const skip = (safePage - 1) * safeLimit
    const where: FindOptionsWhere<LogEntity> = { orderId }
    if (user.role === Role.OPERATOR) {
      where.byUserId = user.id
    }

    const [data, total] = await this.logRepository.findAndCount({
      where,
      order: { createdAt: "ASC" },
      skip,
      take: safeLimit,
    })

    return { data, total }
  }

  async updateUserLog(
    id: string,
    payload: UpdateCustomUserLogDto,
    user: { id: string; role: Role }
  ): Promise<LogEntity> {
    const log = await this.logRepository.findOne({ where: { id } })
    if (!log) {
      throw new NotFoundException("Order log not found")
    }

    if (log.source !== LogSource.User) {
      throw new ForbiddenException("Only user logs can be updated")
    }

    if (user.role === Role.OPERATOR && log.byUserId !== user.id) {
      throw new ForbiddenException("You can only update your own logs")
    }
    log.message = payload.message

    return this.logRepository.save(log)
  }

  async deleteUserLog(id: string, user: { id: string; role: Role }): Promise<void> {
    const log = await this.logRepository.findOne({ where: { id } })
    if (!log) {
      throw new NotFoundException("Order log not found")
    }

    if (log.source !== LogSource.User) {
      throw new ForbiddenException("Only user logs can be deleted")
    }

    if (user.role === Role.OPERATOR && log.byUserId !== user.id) {
      throw new ForbiddenException("You can only delete your own logs")
    }

    await this.logRepository.remove(log)
  }
}
