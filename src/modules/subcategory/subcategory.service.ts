import { Injectable, NotFoundException } from "@nestjs/common"
import { CreateSubcategoryDto } from "./dto/create-subcategory.dto"
import { UpdateSubcategoryDto } from "./dto/update-subcategory.dto"
import { InjectRepository } from "@nestjs/typeorm"
import { Subcategory } from "./entities/subcategory.entity"
import { Repository } from "typeorm"
import { Lang } from "src/types/Lang"
import { TranslatableException } from "@/utils/exception"

@Injectable()
export class SubcategoryService {
  constructor(
    @InjectRepository(Subcategory) private repo: Repository<Subcategory>
  ) {}
  async create(createSubcategoryDto: CreateSubcategoryDto) {
    const subcategory = this.repo.create(createSubcategoryDto)
    const savedSubcategory = await this.repo.save(subcategory)

    // Yaratilgan subkategoriyani to'liq ma'lumotlar bilan qaytaraman
    return this.findOne(savedSubcategory.id)
  }

  async findAll(lang?: string, categoryId?: string) {
    const queryBuilder = this.repo
      .createQueryBuilder("subcategory")
      .leftJoinAndSelect("subcategory.translations", "translations")
      .leftJoinAndSelect("subcategory.category", "category")
      .leftJoinAndSelect("category.translations", "categoryTranslations")

    // Agar category_id berilsa, faqat o'sha kategoriyaga tegishli subkategoriyalarni olaman
    if (categoryId) {
      queryBuilder.where("category.id = :categoryId", { categoryId })
    }

    const subcategories = await queryBuilder.getMany()

    const data = subcategories.map((subcategory) => {
      // Lang parametri mavjud va valid bo'lsa bitta tilda qaytarish
      const isValidLang =
        lang &&
        lang !== "undefined" &&
        lang.trim() !== "" &&
        ["en", "ru", "uz"].includes(lang)

      if (isValidLang) {
        // Bitta tilda qaytarish
        const translation = subcategory.translations?.find(
          (t) => t.lang === lang
        )
        const categoryTranslation = subcategory.category?.translations?.find(
          (t) => t.lang === lang
        )
        return {
          id: subcategory.id,
          name: translation?.name || "",
          category: subcategory.category
            ? {
                id: subcategory.category.id,
                iconUrl: subcategory.category.iconUrl,
                name: categoryTranslation?.name || "",
              }
            : null,
        }
      } else {
        // 3 ta tilda qaytarish - har doim translations qaytarish
        return {
          id: subcategory.id,
          translations:
            subcategory.translations?.map((t) => ({
              lang: t.lang,
              name: t.name,
            })) || [],
          category: subcategory.category
            ? {
                id: subcategory.category.id,
                iconUrl: subcategory.category.iconUrl,
                translations:
                  subcategory.category.translations?.map((t) => ({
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
  findAllWithProps(lang: Lang) {
    return (
      this.repo
        .createQueryBuilder("subcategory")
        .leftJoinAndSelect(
          "subcategory.translations",
          "translations",
          "translations.lang = :lang",
          { lang }
        )

        .leftJoinAndSelect("subcategory.properties", "property")
        .leftJoinAndSelect("property.values", "value")

        // Filtered property translations by lang
        .leftJoinAndSelect(
          "property.translations",
          "property_translation",
          "property_translation.lang = :lang",
          { lang }
        )

        // Filtered value translations by lang (optional)
        .leftJoinAndSelect(
          "value.translations",
          "value_translation",
          "value_translation.lang = :lang",
          { lang }
        )

        .getMany()
    )
  }
  async findOne(id: string, lang?: string) {
    const queryBuilder = this.repo
      .createQueryBuilder("subcategory")
      .where({ id })
      .leftJoinAndSelect("subcategory.translations", "translations")
      .leftJoinAndSelect("subcategory.category", "category")
      .leftJoinAndSelect("category.translations", "categoryTranslations")
      .leftJoinAndSelect("subcategory.properties", "property")
      .leftJoinAndSelect("property.translations", "property_translations")
      .leftJoinAndSelect("property.values", "property_value")
      .leftJoinAndSelect(
        "property_value.translations",
        "property_value_translations"
      )

    const subcategory = await queryBuilder.getOne()

    if (!subcategory) {
      throw new TranslatableException("subcategory.notFound")
    }

    // Lang parametri mavjud va valid bo'lsa bitta tilda qaytarish
    const isValidLang =
      lang &&
      lang !== "undefined" &&
      lang.trim() !== "" &&
      ["en", "ru", "uz"].includes(lang)

    if (isValidLang) {
      // Bitta tilda qaytarish
      const translation = subcategory.translations.find((t) => t.lang === lang)
      const categoryTranslation = subcategory.category?.translations.find(
        (t) => t.lang === lang
      )

      return {
        success: true,
        data: {
          id: subcategory.id,
          name: translation?.name || "",
          category: subcategory.category
            ? {
                id: subcategory.category.id,
                iconUrl: subcategory.category.iconUrl,
                name: categoryTranslation?.name || "",
              }
            : null,
          properties: subcategory.properties?.map((prop) => {
            const propTranslation = prop.translations.find(
              (t) => t.lang === lang
            )
            return {
              id: prop.id,
              name: propTranslation?.name || "",
              values: prop.values?.map((val) => {
                const valTranslation = val.translations.find(
                  (t) => t.lang === lang
                )
                return {
                  id: val.id,
                  value: valTranslation?.value || "",
                }
              }),
            }
          }),
        },
      }
    } else {
      // 3 ta tilda qaytarish - har doim translations qaytarish
      const cleanSubcategory = {
        id: subcategory.id,
        translations: subcategory.translations.map((t) => ({
          lang: t.lang,
          name: t.name,
        })),
        category: subcategory.category
          ? {
              id: subcategory.category.id,
              iconUrl: subcategory.category.iconUrl,
              translations: subcategory.category.translations.map((t) => ({
                lang: t.lang,
                name: t.name,
              })),
            }
          : null,
        properties: subcategory.properties?.map((prop) => ({
          id: prop.id,
          translations: prop.translations.map((t) => ({
            lang: t.lang,
            name: t.name,
          })),
          values: prop.values?.map((val) => ({
            id: val.id,
            translations: val.translations.map((t) => ({
              lang: t.lang,
              value: t.value,
            })),
          })),
        })),
      }

      return {
        success: true,
        data: cleanSubcategory,
      }
    }
  }

  async update(id: string, updateSubcategoryDto: UpdateSubcategoryDto) {
    // Avval subkategoriya mavjudligini tekshiraman
    const existingSubcategory = await this.repo.findOne({
      where: { id },
      relations: ["translations"],
    })

    if (!existingSubcategory) {
      throw new TranslatableException("subcategory.notFound")
    }

    // Ma'lumotlarni yangilayman
    await this.repo.save({ id, ...updateSubcategoryDto })

    // Yangilangan subkategoriyani to'liq ma'lumotlar bilan qaytaraman
    return this.findOne(id)
  }

  async remove(id: string) {
    // Avval subkategoriya mavjudligini tekshiraman
    const existingSubcategory = await this.repo.findOne({ where: { id } })

    if (!existingSubcategory) {
      throw new TranslatableException("subcategory.notFound")
    }

    await this.repo.delete(id)

    return {
      success: true,
      message: "Subkategoriya muvaffaqiyatli o'chirildi",
    }
  }
}
