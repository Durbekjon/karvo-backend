import { FastifyRequest } from "fastify"
import { Role } from "./Role"
export interface AuthenticatedRequest extends FastifyRequest {
  user: {
    userId: string
    role: Role
  }
}
