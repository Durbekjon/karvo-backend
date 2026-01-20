const { DataSource } = require("typeorm")
const { join } = require("path")
require("dotenv").config()

module.exports = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false,
  schema: "public",
  entities: [join(__dirname, "**", "*.entity.{ts,js}")],
  migrationsTableName: "migrations",
  migrations: [join(__dirname, "migrations", "*.{ts,js}")],
})
