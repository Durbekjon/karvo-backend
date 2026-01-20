const { DataSource } = require("typeorm")
const { join } = require("path")

// Try to load .env.production if it exists (for local testing)
// In Docker, environment variables are usually passed directly
try {
  require("dotenv").config({ path: ".env.production" })
} catch (e) {
  // If .env.production doesn't exist, that's OK - use environment variables
}

// In production, this file will be in dist/ormconfig.prod.js
// So __dirname will be dist/
const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  schema: "public",
  synchronize: false,
  // Entities are in dist/modules/**/*.entity.js
  entities: [join(__dirname, "modules", "**", "*.entity.js")],
  migrationsTableName: "migrations",
  // Migrations are in dist/migrations/*.js
  migrations: [join(__dirname, "migrations", "*.js")],
})

module.exports = AppDataSource

