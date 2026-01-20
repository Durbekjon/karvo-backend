import { Lang } from "src/types/Lang"
import { PropertyInputType } from "../entities/property.entity"
import { CreatePropertyDto } from "./create-property.dto"
import { validate } from "class-validator"
import { plainToInstance } from "class-transformer"
import { log } from "console"

describe("CreatePropertyDto", () => {
  it("should validate with correct data", async () => {
    const validData = plainToInstance(CreatePropertyDto, {
      subcategory: { id: "f3de0a33-2e27-4c5d-9b77-bd6dcff9f000" },
      inputType: PropertyInputType.SELECT,
      translations: [
        {
          lang: Lang.UZ,
          name: "Ekran o'lchami",
        },
      ],
    })

    const errors = await validate(validData)
    expect(errors.length).toBe(0)
  })

  it("should fail if subcategoryId is not UUID", async () => {
    const data = plainToInstance(CreatePropertyDto, {
      inputType: PropertyInputType.SELECT,
      translations: [{ lang: Lang.UZ, name: "Test" }],
    })

    const errors = await validate(data)

    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0].property).toBe("subcategory")
  })

  it("should fail if translations are missing or empty", async () => {
    const data = plainToInstance(CreatePropertyDto, {
      subcategory: { id: "f3de0a33-2e27-4c5d-9b77-bd6dcff9f000" },
      inputType: PropertyInputType.SELECT,
      translations: [],
    })

    const errors = await validate(data)
    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0].property).toBe("translations")
  })
})
