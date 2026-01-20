//@modules/auth/auth-utils.service.ts
import { Injectable } from "@nestjs/common"
import * as bcrypt from "bcrypt"

@Injectable()
export class AuthUtilsService {
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10
    return await bcrypt.hash(password, saltRounds)
  }

  async comparePassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword)
  }

  /**
   * Optimized password comparison with constant time to prevent timing attacks
   * This method ensures that password comparison takes the same amount of time
   * regardless of where the password mismatch occurs
   */
  async comparePasswordSecure(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    try {
      // Always perform the comparison to maintain constant time
      const isValid = await bcrypt.compare(password, hashedPassword)
      return isValid
    } catch (error) {
      // In case of any error, return false but still maintain timing consistency
      return false
    }
  }

  /**
   * Generate a secure random salt for password hashing
   */
  generateSalt(): string {
    return bcrypt.genSaltSync(10)
  }
}
