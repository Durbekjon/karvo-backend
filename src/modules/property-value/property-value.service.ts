import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { CreatePropertyValueDto } from "./dto/create-property-value.dto"
import { UpdatePropertyValueDto } from "./dto/update-property-value.dto"
import { PropertyValue } from "./entities/property-value.entity"
import { PropertyValueTranslation } from "src/modules/property-value-translation/entities/property-value-translation.entity"
import { plainToInstance } from "class-transformer"

@Injectable()
export class PropertyValueService {
  constructor(
    @InjectRepository(PropertyValue)
    private repo: Repository<PropertyValue>
  ) {}

  async create(createPropertyValueDto: CreatePropertyValueDto) {
    const propertyValue = this.repo.create({
      property: { id: createPropertyValueDto.property.id } as any,
      translations: createPropertyValueDto.translations?.map((t) =>
        plainToInstance(PropertyValueTranslation, { ...t })
      ),
    })

    return await this.repo.save(propertyValue)
  }

  async findAll(lang?: string) {
    const propertyValues = await this.repo.find({
      relations: ["property", "property.translations"],
    })

    const data = propertyValues.map((propertyValue) => {
      // Lang parametri mavjud va valid bo'lsa bitta tilda qaytarish
      const isValidLang =
        lang &&
        lang !== "undefined" &&
        lang.trim() !== "" &&
        ["en", "ru", "uz"].includes(lang)

      if (isValidLang) {
        // Bitta tilda qaytarish
        const translation = propertyValue.translations?.find(
          (t) => t.lang === lang
        )
        const propertyTranslation = propertyValue.property?.translations?.find(
          (t) => t.lang === lang
        )
        return {
          id: propertyValue.id,
          value: translation?.value || "",
          property: propertyValue.property
            ? {
                id: propertyValue.property.id,
                inputType: propertyValue.property.inputType,
                name: propertyTranslation?.name || "",
              }
            : null,
        }
      } else {
        // 3 ta tilda qaytarish - har doim translations qaytarish
        return {
          id: propertyValue.id,
          translations:
            propertyValue.translations?.map((t) => ({
              lang: t.lang,
              value: t.value,
            })) || [],
          property: propertyValue.property
            ? {
                id: propertyValue.property.id,
                inputType: propertyValue.property.inputType,
                translations:
                  propertyValue.property.translations?.map((t) => ({
                    lang: t.lang,
                    name: t.name,
                  })) || [],
              }
            : null,
        }
      }
    })

    return {
      success: true,
      data,
    }
  }

  async findOne(id: string) {
    return await this.repo.findOne({
      where: { id },
      relations: ["property", "property.translations"],
    })
  }

  async update(id: string, updatePropertyValueDto: UpdatePropertyValueDto) {
    await this.repo.update(id, updatePropertyValueDto)
    return this.findOne(id)
  }

  async remove(id: string) {
    return await this.repo.delete({ id })
  }
}
