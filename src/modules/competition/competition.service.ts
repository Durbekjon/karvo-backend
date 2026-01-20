import { Injectable, BadRequestException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import {
  Repository,
  FindManyOptions,
  LessThanOrEqual,
  MoreThan,
  DataSource,
} from "typeorm"
import { Competition } from "./entities/competition.entity"
import { CompetitionPrize } from "./entities/competition-prize.entity"
import { CompetitionParticipant } from "./entities/competition-participant.entity"
import { Seller } from "@modules/seller/entities/seller.entity"
import { CreateCompetitionDto } from "./dto/create-competition.dto"
import { UpdateCompetitionDto } from "./dto/update-competition.dto"
import { CompetitionResponseDto } from "./dto/competition-response.dto"
import { CompetitionParticipantsQueryDto } from "./dto/competition-participants-query.dto"
import { TranslatableException } from "@/utils/exception"

@Injectable()
export class CompetitionService {
  constructor(
    @InjectRepository(Competition)
    private readonly competitionRepo: Repository<Competition>,
    @InjectRepository(CompetitionPrize)
    private readonly prizeRepo: Repository<CompetitionPrize>,
    @InjectRepository(CompetitionParticipant)
    private readonly participantRepo: Repository<CompetitionParticipant>,
    @InjectRepository(Seller)
    private readonly sellerRepo: Repository<Seller>,
    private readonly dataSource: DataSource
  ) {}

  /**
   * Create a new competition
   */
  async create(
    createCompetitionDto: CreateCompetitionDto
  ): Promise<CompetitionResponseDto> {
    const { startDate, finishDate, prizes } = createCompetitionDto

    // Validate dates
    const start = new Date(startDate)
    const finish = new Date(finishDate)
    const now = new Date()

    if (start >= finish) {
      throw new BadRequestException("Start date must be before finish date")
    }

    // Check if there's already an active competition
    const existingActive = await this.competitionRepo.findOne({
      where: { isActive: true },
    })

    if (existingActive) {
      throw new BadRequestException(
        "Only one active competition is allowed at a time"
      )
    }

    // Create competition
    const competition = this.competitionRepo.create({
      startDate: start,
      finishDate: finish,
      isActive: true, // Will be activated when start date is reached
      isFinished: false,
    })

    const savedCompetition = await this.competitionRepo.save(competition)

    // Create prizes
    try {
      const prizeEntities = prizes.map((prize) =>
        this.prizeRepo.create({
          rank: prize.rank,
          prize: prize.prize,
          competition: { id: savedCompetition.id },
        })
      )

      await this.prizeRepo.save(prizeEntities)
    } catch (error) {
      console.error(`[CompetitionService.create] Error saving prizes:`, error)
      throw new BadRequestException("Failed to create competition prizes")
    }

    return this.mapToResponseDto(savedCompetition)
  }

  /**
   * Get all competitions with pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 10
  ): Promise<{
    data: CompetitionResponseDto[]
    total: number
    page: number
    limit: number
    totalPages: number
  }> {
    // Use QueryBuilder for reliable nested relation loading
    const qb = this.competitionRepo
      .createQueryBuilder("competition")
      .leftJoinAndSelect("competition.prizes", "prizes")
      .leftJoinAndSelect("competition.participants", "participants")
      .leftJoinAndSelect("participants.seller", "seller")
      .leftJoinAndSelect("seller.user", "user")
      .orderBy("competition.createdAt", "DESC")
      .skip((page - 1) * limit)
      .take(limit)

    const [competitions, total] = await qb.getManyAndCount()

    const data = await Promise.all(
      competitions.map((competition) => this.mapToResponseDto(competition))
    )

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  /**
   * Get competition by ID
   */
  async findOne(id: string): Promise<CompetitionResponseDto> {
    const competition = await this.competitionRepo
      .createQueryBuilder("competition")
      .leftJoinAndSelect("competition.prizes", "prizes")
      .leftJoinAndSelect("competition.participants", "participants")
      .leftJoinAndSelect("participants.seller", "seller")
      .leftJoinAndSelect("seller.user", "user")
      .where("competition.id = :id", { id })
      .getOne()

    if (!competition) {
      throw new TranslatableException("error.notFound", null, 404)
    }

    return this.mapToResponseDto(competition)
  }

  /**
   * Update competition
   */
  async update(
    id: string,
    updateCompetitionDto: UpdateCompetitionDto
  ): Promise<CompetitionResponseDto> {
    const competition = await this.competitionRepo.findOne({
      where: { id },
      relations: ["prizes"],
    })

    if (!competition) {
      throw new TranslatableException("error.notFound", null, 404)
    }

    // If competition is finished, don't allow updates
    if (competition.isFinished) {
      throw new BadRequestException("Cannot update finished competition")
    }

    const { startDate, finishDate, prizes } = updateCompetitionDto

    if (startDate) {
      const start = new Date(startDate)
      competition.startDate = start
    }

    if (finishDate) {
      const finish = new Date(finishDate)
      if (competition.startDate >= finish) {
        throw new BadRequestException("Finish date must be after start date")
      }
      competition.finishDate = finish
    }

    // Update prizes if provided
    if (prizes) {
      try {
        // Use transaction to ensure data consistency
        await this.dataSource.transaction(async (manager) => {
          // Remove existing prizes
          await manager
            .createQueryBuilder()
            .delete()
            .from(CompetitionPrize)
            .where("competitionId = :id", { id })
            .execute()

          // Create new prizes in batch
          const prizeEntities = prizes.map((prize) =>
            manager.create(CompetitionPrize, {
              rank: prize.rank,
              prize: prize.prize,
              competition: { id: competition.id },
            })
          )

          await manager.save(CompetitionPrize, prizeEntities)
        })
      } catch (error) {
        console.error(
          `[CompetitionService.update] Error updating prizes:`,
          error
        )
        throw new BadRequestException("Failed to update competition prizes")
      }
    }

    // Prevent TypeORM from attempting to update prize relations by nulling FK
    // We already handled prizes explicitly above; saving the parent with
    // relations loaded can trigger an UPDATE setting competitionId to NULL.
    // Remove the loaded relation before saving scalar fields.
    delete (competition as any).prizes
    const updatedCompetition = await this.competitionRepo.save(competition)

    return this.mapToResponseDto(updatedCompetition)
  }

  /**
   * Get competition participants with pagination
   */
  async getParticipants(
    competitionId: string,
    query: CompetitionParticipantsQueryDto
  ): Promise<{
    data: any[]
    total: number
    page: number
    limit: number
    totalPages: number
  }> {
    const competition = await this.competitionRepo.findOne({
      where: { id: competitionId },
    })

    if (!competition) {
      throw new TranslatableException("error.notFound", null, 404)
    }

    const [participants, total] = await this.participantRepo.findAndCount({
      where: { competition: { id: competitionId } },
      relations: ["seller", "seller.user"],
      order: { points: "DESC", joinedAt: "ASC" },
      skip: ((query.page || 1) - 1) * (query.limit || 10),
      take: query.limit || 10,
    })

    const data = participants.map((participant) => ({
      id: participant?.id,
      points: participant?.points,
      joinedAt: participant?.joinedAt,
      updatedAt: participant?.updatedAt,
      seller: {
        id: participant?.seller?.id,
        user: {
          id: participant.seller?.user?.id,
          name: participant.seller?.user?.name,
          phone: participant.seller?.user?.phone,
        },
      },
    }))

    return {
      data,
      total,
      page: query.page || 1,
      limit: query.limit || 10,
      totalPages: Math.ceil(total / (query.limit || 10)),
    }
  }

  /**
   * Add participant to competition (called when seller makes successful referral delivery)
   */
  async addParticipant(competitionId: string, sellerId: string): Promise<void> {
    // Check if competition exists and is active
    const competition = await this.competitionRepo.findOne({
      where: { id: competitionId, isActive: true },
    })

    if (!competition) {
      return // Competition not found or not active
    }

    // Check if seller is already a participant
    const existingParticipant = await this.participantRepo.findOne({
      where: { competition: { id: competitionId }, seller: { id: sellerId } },
    })

    if (existingParticipant) {
      // Increment points
      existingParticipant.points += 1
      await this.participantRepo.save(existingParticipant)
    } else {
      // Create new participant
      const seller = await this.sellerRepo.findOne({ where: { id: sellerId } })
      if (!seller) {
        return // Seller not found
      }

      const participant = this.participantRepo.create({
        competition: { id: competition.id },
        seller: { id: seller.id },
        points: 1,
      })

      await this.participantRepo.save(participant)
    }
  }

  /**
   * Get active competition
   */
  async getActiveCompetition(): Promise<Competition | null> {
    return this.competitionRepo.findOne({
      where: { isActive: true },
      relations: ["prizes"],
    })
  }

  /**
   * Update competition status based on current date
   */
  async updateCompetitionStatus(): Promise<void> {
    const now = new Date()

    // Activate competitions that should start
    await this.competitionRepo.update(
      {
        isActive: false,
        isFinished: false,
        startDate: LessThanOrEqual(now),
        finishDate: MoreThan(now),
      },
      { isActive: true }
    )

    // Finish competitions that should end
    await this.competitionRepo.update(
      {
        isActive: true,
        isFinished: false,
        finishDate: LessThanOrEqual(now),
      },
      { isActive: false, isFinished: true }
    )
  }

  /**
   * Calculate competition progress percentage
   */
  private calculateProgress(competition: Competition): number {
    const now = new Date()
    const start = competition.startDate
    const finish = competition.finishDate

    // Competition hasn't started yet
    if (now < start) {
      return 0
    }

    // Competition has finished
    if (now >= finish) {
      return 100
    }

    // Calculate progress between start and finish
    const totalDuration = finish.getTime() - start.getTime()
    const elapsed = now.getTime() - start.getTime()
    const progress = Math.round((elapsed / totalDuration) * 100)

    // Ensure progress is between 0 and 100
    return Math.max(0, Math.min(100, progress))
  }

  /**
   * Map entity to response DTO
   */
  private async mapToResponseDto(
    competition: Competition
  ): Promise<CompetitionResponseDto> {
    const progress = this.calculateProgress(competition)
    return {
      id: competition?.id,
      startDate: competition.startDate,
      finishDate: competition.finishDate,
      isActive: competition.isActive,
      isFinished: competition.isFinished,
      createdAt: competition.createdAt,
      updatedAt: competition.updatedAt,
      prizes:
        competition.prizes?.map((prize) => ({
          id: prize?.id,
          rank: prize.rank,
          prize: prize.prize,
          createdAt: prize.createdAt,
        })) || [],
      participants:
        competition.participants
          ?.filter(
            (participant) => participant.seller && participant.seller.user
          )
          ?.map((participant) => ({
            id: participant.id,
            points: participant.points,
            joinedAt: participant.joinedAt,
            updatedAt: participant.updatedAt,
            seller: {
              id: participant.seller.id,
              user: {
                id: participant.seller.user.id,
                name: participant.seller.user.name,
                phone: participant.seller.user.phone,
              },
              storeName: participant.seller.storeName,
            },
          })) || [],
      progress,
    }
  }
}
