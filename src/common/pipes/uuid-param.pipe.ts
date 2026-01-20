// src/common/pipes/uuid-param.pipe.ts
import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common"
import isUUID from "validator/lib/isUUID"

@Injectable()
export class UUIDParamPipe implements PipeTransform {
  transform(value: unknown) {
    if (typeof value !== "string") {
      throw new BadRequestException("Validation failed (uuid is expected)")
    }
    // "  %220f1a-...%22  " -> 0f1a-...
    const cleaned = decodeURIComponent(value)
      .trim()
      .replace(/^["']|["']$/g, "")

    // v3, v4 yoki v5 dan bittasi bo‘lsa ham qabul qilamiz
    if (isUUID(cleaned, 3) || isUUID(cleaned, 4) || isUUID(cleaned, 5)) {
      return cleaned
    }
    throw new BadRequestException("Validation failed (uuid is expected)")
  }
}
