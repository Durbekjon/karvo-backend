import { MigrationInterface, QueryRunner } from "typeorm"

export class AddIsArchivedToReferralLink1757565300000 implements MigrationInterface {
    name = 'AddIsArchivedToReferralLink1757565300000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "referral_link" ADD "isArchived" boolean NOT NULL DEFAULT false`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "referral_link" DROP COLUMN "isArchived"`)
    }
}