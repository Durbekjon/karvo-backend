import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Post,
  Query,
  Req,
  UseInterceptors,
} from "@nestjs/common"
import { ImageUploadService } from "./image-upload.service"
import { FastifyRequest } from "fastify"
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiOperation,
} from "@nestjs/swagger"
import { ImageResponseDto } from "./dto/image-responce.dto"

@ApiTags("Image Upload (Rasm yuklash)")
@Controller("image-upload")
export class ImageUploadController {
  constructor(private readonly imageUploadService: ImageUploadService) {}
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
        title: {
          type: "string",
        },
      },
    },
  })
  @ApiBadRequestResponse()
  @ApiResponse({
    status: 200,
    description: "Single image uploaded successfully",
    type: ImageResponseDto,
  })
  @Post("single")
  @ApiOperation({
    summary: "Bitta rasm yuklash",
    description:
      "Bitta rasm faylini ImageKit CDN'iga yuklash va to'liq URL olish.",
  })
  async uploadSingle(@Req() req: FastifyRequest) {
    if (typeof (req as any).isMultipart === "function" && !(req as any).isMultipart()) {
      throw new BadRequestException(
        "Request must be multipart/form-data with a file field named 'file'"
      )
    }

    let file
    try {
      file = await req.file()
    } catch (err) {
      throw new BadRequestException(
        "Could not read multipart payload. Ensure the request uses multipart/form-data."
      )
    }

    if (!file) {
      throw new BadRequestException("No file uploaded. Use field name 'file'.")
    }

    return this.imageUploadService.uploadSingle(file)
  }
  @Post("many")
  @ApiOperation({
    summary: "Ko'p rasm yuklash",
    description:
      "Bir nechta rasm faylini ImageKit CDN'iga yuklash.",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: {
            type: "string",
            format: "binary",
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: "Multiple images uploaded successfully",
    type: [ImageResponseDto],
  })
  @ApiBadRequestResponse()
  async uploadMany(@Req() req: FastifyRequest) {
    if (
      typeof (req as any).isMultipart === "function" &&
      !(req as any).isMultipart()
    ) {
      throw new BadRequestException(
        "Request must be multipart/form-data with files[] field"
      )
    }

    let files
    try {
      files = req.files()
    } catch (err) {
      throw new BadRequestException(
        "Could not read multipart payload. Ensure the request uses multipart/form-data."
      )
    }

    if (!files) {
      throw new BadRequestException("No files uploaded")
    }

    return this.imageUploadService.uploadMany(files)
  }
  @Delete("single")
  @ApiOperation({
    summary: "Rasm o'chirish",
    description: "URL yoki fayl nomi bo'yicha rasmni ImageKit'dan o'chirish",
  })
  @ApiBody({
    description: "Delete a single image by its URL",
    type: ImageResponseDto,
  })
  @ApiBadRequestResponse()
  @ApiQuery({ name: "url", required: false, type: String })
  async deleteSingle(@Req() req: FastifyRequest, @Query("url") url: string, @Body("url") urlFromBody?: string) {

    const incomingUrl = url ?? urlFromBody

    // Normalize and validate the incoming url query
    if (!incomingUrl || typeof incomingUrl !== "string") {
      throw new BadRequestException(
        "Parameter 'url' is required in query or body"
      )
    }

    let candidate = incomingUrl

    try {
      candidate = decodeURIComponent(candidate)
    } catch (_) {
      // If decoding fails, continue with the original value
    }

    candidate = candidate.trim()

    // Strip wrapping quotes if present
    if (
      (candidate.startsWith('"') && candidate.endsWith('"')) ||
      (candidate.startsWith("'") && candidate.endsWith("'"))
    ) {
      candidate = candidate.substring(1, candidate.length - 1)
    }

    // Support passing a full URL by extracting the last pathname segment
    if (candidate.startsWith("http://") || candidate.startsWith("https://")) {
      try {
        const parsed = new URL(candidate)
        const last = parsed.pathname.split("/").filter(Boolean).pop() || ""
        candidate = last
      } catch (_) {
        throw new BadRequestException("Invalid URL format in 'url' query")
      }
    }

    const fileName = candidate.trim()

    // Basic filename validation: non-empty, no quotes, no slashes
    if (
      !fileName ||
      fileName.includes('"') ||
      fileName.includes("%22") ||
      fileName.includes("/")
    ) {
      throw new BadRequestException("Invalid file name in 'url' query")
    }

    return this.imageUploadService.deleteFile(fileName)
  }
}
