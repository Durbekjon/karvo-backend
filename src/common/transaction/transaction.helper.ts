import { DataSource, QueryRunner } from "typeorm"

export type TransactionWork<T> = (qr: QueryRunner) => Promise<T>

export class TransactionHelper {
  constructor(private readonly dataSource: DataSource) {}

  async withTransaction<T>(work: TransactionWork<T>, retries = 2): Promise<T> {
    let attempt = 0
    while (true) {
      const qr = this.dataSource.createQueryRunner()
      await qr.connect()
      await qr.startTransaction("READ COMMITTED")
      try {
        const result = await work(qr)
        await qr.commitTransaction()
        await qr.release()
        return result
      } catch (err: any) {
        try {
          await qr.rollbackTransaction()
        } finally {
          await qr.release()
        }
        const code = err?.code || err?.errno || err?.message
        const isRetryable =
          typeof code === "string" &&
          (code.includes("40001") || // serialization failure
            code.includes("deadlock") ||
            code.includes("could not serialize access"))
        if (isRetryable && attempt < retries) {
          attempt++
          continue
        }
        throw err
      }
    }
  }
}


