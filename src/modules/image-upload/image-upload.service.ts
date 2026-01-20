import { MultipartFile } from "@fastify/multipart"
import { BadRequestException, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import ImageKit = require("imagekit")
import * as path from "path"
import { v4 as uuidv4 } from "uuid"
import { TranslatableException } from "@/utils/exception"

type ImageKitFileRecord = { fileId: string; name: string }

@Injectable()
export class ImageUploadService {
  private readonly imageKit: ImageKit
  private readonly imageKitFolder: string
  private readonly imageKitEndpoint: string
  private readonly maxFileSize: number = 10 * 1024 * 1024 // 10MB

  constructor(private readonly configService: ConfigService) {
    const publicKey =
      this.configService.get<string>("IMAGEKIT_PUBLIC_KEY") || ""
    const privateKey =
      this.configService.get<string>("IMAGEKIT_PRIVATE_KEY") || ""
    const urlEndpoint =
      this.configService.get<string>("IMAGEKIT_URL_ENDPOINT") || ""

    if (!publicKey || !privateKey || !urlEndpoint) {
      throw new Error(
        "ImageKit configuration is missing. Please set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT."
      )
    }

    this.imageKit = new ImageKit({
      publicKey,
      privateKey,
      urlEndpoint,
    })

    this.imageKitFolder = this.normalizeFolderPath(
      this.configService.get<string>("IMAGEKIT_FOLDER") || "/karvo"
    )
    this.imageKitEndpoint = this.normalizeEndpoint(urlEndpoint)
  }

  /**
   * Normalize folder path to always start with "/" and never end with "/"
   */
  private normalizeFolderPath(folder: string): string {
    if (!folder) {
      return "/karvo"
    }
    let normalized = folder.trim()
    if (!normalized.startsWith("/")) {
      normalized = `/${normalized}`
    }
    if (normalized.length > 1 && normalized.endsWith("/")) {
      normalized = normalized.slice(0, -1)
    }
    return normalized
  }

  /**
   * Ensure ImageKit endpoint has no trailing slash
   */
  private normalizeEndpoint(endpoint: string): string {
    return endpoint.endsWith("/") ? endpoint.slice(0, -1) : endpoint
  }

  /**
   * Extract file extension from filename or mimetype
   */
  private getFileExtension(filename?: string, mimetype?: string): string {
    if (filename) {
      const ext = path.extname(filename).toLowerCase()
      if (ext && ext.length > 1) {
        return ext
      }
    }

    if (mimetype) {
      const mimeToExt: Record<string, string> = {
        "image/jpeg": ".jpg",
        "image/jpg": ".jpg",
        "image/png": ".png",
        "image/gif": ".gif",
        "image/webp": ".webp",
        "image/svg+xml": ".svg",
        "image/bmp": ".bmp",
      }
      return mimeToExt[mimetype.toLowerCase()] || ".jpg"
    }

    return ".jpg"
  }

  /**
   * Generate unique filename
   */
  private generateUniqueFilename(
    originalFilename?: string,
    mimetype?: string
  ): string {
    const ext = this.getFileExtension(originalFilename, mimetype)
    const uniqueId = uuidv4()
    return `${uniqueId}${ext}`
  }

  /**
   * Validate file is an image
   */
  private validateImageFile(mimetype?: string, buffer?: Buffer): void {
    if (!mimetype || !mimetype.startsWith("image/")) {
      throw new BadRequestException("File must be an image")
    }

    if (buffer && buffer.length > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`
      )
    }
  }

  /**
   * Extract filename from URL or path
   */
  private extractFilenameFromUrl(urlOrPath: string): string {
    try {
      if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
        const url = new URL(urlOrPath)
        return path.basename(url.pathname)
      }

      return path.basename(urlOrPath)
    } catch {
      return path.basename(urlOrPath)
    }
  }

  /**
   * Build folderPath query string ensuring trailing slash (required by ImageKit)
   */
  private folderPathForQuery(folderPath?: string): string | undefined {
    if (!folderPath) {
      return undefined
    }
    const normalized = this.normalizeFolderPath(folderPath)
    return normalized.endsWith("/") ? normalized : `${normalized}/`
  }

  /**
   * Extract filename and folder information from a provided file reference
   */
  private extractFileIdentifier(fileNameOrUrl: string): {
    filename: string
    folderPath?: string
  } {
    if (!fileNameOrUrl) {
      return { filename: "" }
    }

    if (
      this.imageKitEndpoint &&
      (fileNameOrUrl.startsWith("http://") ||
        fileNameOrUrl.startsWith("https://"))
    ) {
      try {
        const url = new URL(fileNameOrUrl)
        if (fileNameOrUrl.startsWith(this.imageKitEndpoint)) {
          const endpointUrl = new URL(this.imageKitEndpoint)
          let relativePath = url.pathname
          if (endpointUrl.pathname && endpointUrl.pathname !== "/") {
            relativePath = relativePath.replace(endpointUrl.pathname, "")
          }
          const segments = relativePath.split("/").filter(Boolean)
          const filename = segments.pop() || ""
          const folderPath = segments.length
            ? `/${segments.join("/")}`
            : this.imageKitFolder
          return { filename, folderPath }
        }
      } catch {
        // Ignore and fallback to default extraction
      }
    }

    return {
      filename: this.extractFilenameFromUrl(fileNameOrUrl),
      folderPath: this.imageKitFolder,
    }
  }

  /**
   * Upload a buffer to ImageKit
   */
  private async uploadBufferToImageKit(
    buffer: Buffer,
    filename: string
  ): Promise<string> {
    const response = await this.imageKit.upload({
      file: buffer,
      fileName: filename,
      folder: this.imageKitFolder,
    })
    return response.url
  }

  /**
   * Locate a file on ImageKit by filename (and optional folder) and return its ID
   */
  private async resolveFileId(
    fileNameOrUrl: string
  ): Promise<{ fileId: string; name: string }> {
    const { filename, folderPath } = this.extractFileIdentifier(fileNameOrUrl)

    if (!filename) {
      throw new BadRequestException("Invalid file reference")
    }

    const searchParts = [`name="${filename}"`]
    const folderQuery = this.folderPathForQuery(folderPath)
    if (folderQuery) {
      searchParts.push(`folderPath="${folderQuery}"`)
    }

    const files = await this.imageKit.listFiles({
      searchQuery: searchParts.join(" AND "),
      limit: 1,
    })

    if (!files.length) {
      throw new TranslatableException("error.notFound", { value: filename })
    }

    const fileEntry = files.find((entry) => {
      const candidate = entry as Partial<ImageKitFileRecord> | undefined
      return candidate?.fileId !== undefined
    }) as ImageKitFileRecord | undefined

    if (!fileEntry) {
      throw new TranslatableException("error.notFound", { value: filename })
    }

    return { fileId: fileEntry.fileId, name: fileEntry.name }
  }

  /**
   * Upload a single image file
   */
  async uploadSingle(file: MultipartFile): Promise<{ url: string }> {
    try {
      const fileBuffer = await file.toBuffer()

      this.validateImageFile(file.mimetype, fileBuffer)

      const filename = this.generateUniqueFilename(file.filename, file.mimetype)

      const imageUrl = await this.uploadBufferToImageKit(fileBuffer, filename)

      return { url: imageUrl }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error
      }
      throw new BadRequestException(
        `Failed to upload image: ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }

  /**
   * Upload multiple image files
   */
  async uploadMany(
    files: MultipartFile[] | AsyncIterableIterator<MultipartFile>
  ): Promise<{ url: string }[]> {
    const result: { url: string }[] = []

    for await (const file of files) {
      try {
        const res = await this.uploadSingle(file)
        result.push({ url: res.url })
      } catch (error) {
        console.error(`Failed to upload file ${file.filename}:`, error)
        throw error
      }
    }

    return result
  }

  /**
   * Delete a single file by filename or URL
   */
  async deleteFile(
    fileNameOrUrl: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const { fileId, name } = await this.resolveFileId(fileNameOrUrl)

      await this.imageKit.deleteFile(fileId)

      return {
        success: true,
        message: `File ${name} deleted successfully`,
      }
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof TranslatableException
      ) {
        throw error
      }
      throw new BadRequestException(
        `Failed to delete file: ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }

  /**
   * Delete multiple files
   */
  async deleteMany(
    fileNamesOrUrls: string[]
  ): Promise<Array<{ success: boolean; message: string }>> {
    const result: Array<{ success: boolean; message: string }> = []

    if (fileNamesOrUrls.length === 0) {
      throw new BadRequestException("File names array cannot be empty")
    }

    for (const fileNameOrUrl of fileNamesOrUrls) {
      try {
        const res = await this.deleteFile(fileNameOrUrl)
        result.push(res)
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error)
        result.push({
          success: false,
          message: `Failed to delete file: ${errorMessage}`,
        })
      }
    }

    return result
  }
}
