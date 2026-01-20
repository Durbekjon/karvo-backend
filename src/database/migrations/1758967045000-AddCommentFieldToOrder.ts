import { MigrationInterface, QueryRunner } from "typeorm"

export class AddCommentFieldToOrder1758967045000 implements MigrationInterface {
    name = 'AddCommentFieldToOrder1758967045000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "comment" text`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "comment"`)
    }
}