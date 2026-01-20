import "fastify"
import { Role } from "./Role"
declare module "fastify" {
  interface FastifyRequest {
    user?: {
      userId: string
      role: Role
      // Add more user properties if needed (e.g., roles, email)
    }
  }
}
