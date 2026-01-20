import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm"

export class CreateOperatorTable1758997021178 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "operator",
                columns: [
                    {
                        name: "id",
                        type: "uuid",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "uuid"
                    },
                    {
                        name: "balance",
                        type: "decimal",
                        precision: 10,
                        scale: 2,
                        default: 0
                    },
                    {
                        name: "coin",
                        type: "decimal",
                        precision: 10,
                        scale: 2,
                        default: 0
                    },
                    {
                        name: "userId",
                        type: "uuid"
                    }
                ]
            }),
            true
        )

        // Add foreign key for user relationship
        await queryRunner.createForeignKey(
            "operator",
            new TableForeignKey({
                columnNames: ["userId"],
                referencedColumnNames: ["id"],
                referencedTableName: "user",
                onDelete: "CASCADE"
            })
        )
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        const table = await queryRunner.getTable("operator")
        if (table) {
            const foreignKey = table.foreignKeys.find(fk => fk.columnNames.indexOf("userId") !== -1)
            if (foreignKey) {
                await queryRunner.dropForeignKey("operator", foreignKey)
            }
        }
        await queryRunner.dropTable("operator")
    }
}