import { DataSource } from "typeorm"
import { config } from "dotenv"
import { join } from "path"

const NODE_ENV = process.env.NODE_ENV || "development"
const envFile =
  NODE_ENV === "production" ? ".env.production" : ".env.development"

config({ path: envFile })

// Determine if we're in production (compiled) or development
const isProduction = NODE_ENV === "production"

// In production (compiled), __dirname will be dist/
// In development, __dirname will be src/
// Entities: In production they're in dist/modules/**/*.entity.js
// Migrations: In production they're in dist/migrations/*.js
const entitiesPath = isProduction
  ? [join(__dirname, "modules", "**", "*.entity.js")]
  : [join(__dirname, "**", "*.entity.{ts,js}")]

const migrationsPath = isProduction
  ? [join(__dirname, "migrations", "*.js")]
  : [join(__dirname, "migrations", "*.{ts,js}")]

const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  schema: "public",
  synchronize: false,
  entities: entitiesPath,
  migrationsTableName: "migrations",
  migrations: migrationsPath,
})

export default AppDataSource
