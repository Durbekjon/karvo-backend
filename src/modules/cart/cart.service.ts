import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { Cart } from "./entities/cart.entity"
import { CartItem } from "@modules/cart-item/entities/cart-item.entity"
import { Product } from "@modules/product/entities/product.entity"
import { ReferralLink } from "@modules/referral-link/entities/referral-link.entity"
import { Lang } from "@/types/Lang"
import { AddToCartDto } from "./dto/create-cart.dto"
import { CartResponseDto } from "./dto/cart.dto"
import { TranslatableException } from "@/utils/exception"
import { SyncCartDto } from "@modules/cart-item/dto/sync-cart-item.dto"
import { CartItemProperty } from "@modules/cart-item-property/entities/cart-item-property.entity"
import { Client } from "@modules/client/entities/client.entity"
import { logger } from "@/utils/log"

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepo: Repository<Cart>,
    @InjectRepository(Client)
    private clientRepo: Repository<Client>,

    @InjectRepository(CartItem)
    private cartItemRepo: Repository<CartItem>,
    @InjectRepository(CartItem)
    private cartItemPropRepo: Repository<CartItemProperty>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(ReferralLink)
    private referralLinkRepo: Repository<ReferralLink>
  ) {}

  // Get or create a cart for a user with items loaded
  async getCartByUser(userId: string, lang: Lang) {
    const client = await this.clientRepo
      .createQueryBuilder("client")
      .leftJoinAndSelect("client.cart", "cart")
      .leftJoinAndSelect("cart.items", "items")
      .leftJoinAndSelect("items.product", "product")
      .leftJoinAndSelect("product.translations", "translation")
      .leftJoinAndSelect("product.images", "images")
      .leftJoinAndSelect("items.referralLink", "referralLink")
      .leftJoinAndSelect("items.properties", "properties")
      .leftJoinAndSelect("properties.value", "propertyValue")
      .leftJoin("client.user", "user")
      .where("user.id = :userId", { userId })
      .andWhere("translation.lang = :lang", { lang })
      .getOne()

    if (!client?.cart) {
      return this.createCart(userId)
    }
    return client.cart
  }

  // Create a new cart for a user
  async createCart(userId: string): Promise<Cart> {
    const client = await this.clientRepo.findOne({
      where: { user: { id: userId } }, // ✅ Client has `user`
      relations: [
        "cart",
        "cart.items",
        "cart.items.product",
        "cart.items.referralLink",
      ], // preload cart with relations
    })

    if (!client)
      throw new TranslatableException("errors.client.not_found", null, 404)
    if (client.cart) {
      return client.cart
    }

    // Create new cart
    const cart = this.cartRepo.create({ client, items: [] })
    const savedCart = await this.cartRepo.save(cart)

    // Return cart with loaded relations
    const cartWithRelations = await this.cartRepo.findOne({
      where: { id: savedCart.id },
      relations: ["items", "items.product", "items.referralLink"],
    })

    if (!cartWithRelations) {
      throw new TranslatableException(
        "errors.operation_failed",
        { operation: "Cart creation" },
        404
      )
    }

    return cartWithRelations
  }

  // If item with same product + properties + referralLink exists, increment quantity
  async addItem(
    userId: string,
    productId: string,
    quantity: number,
    referralLinkId?: string,
    propertyValueIds: string[] = []
  ): Promise<Cart> {
    const cart = await this.createCart(userId)

    const product = await this.productRepo.findOne({ where: { id: productId } })
    if (!product)
      throw new TranslatableException(
        "errors.resource_not_found",
        { resource: "Product" },
        404
      )

    let referralLink: ReferralLink | undefined
    if (referralLinkId) {
      let link = await this.referralLinkRepo.findOne({
        where: { id: referralLinkId },
      })
      if (!link)
        throw new TranslatableException(
          "errors.resource_not_found",
          { resource: "Referral link" },
          404
        )
      referralLink = link
    }
    if (!cart.items) cart.items = []

    const existingItem = cart.items.find(
      (item) =>
        item.product.id === productId &&
        (item.referralLink?.id ?? null) === (referralLinkId ?? null)
      // Add property matching logic if needed
    )

    if (existingItem) {
      existingItem.quantity = Number(quantity)
      await this.cartItemRepo.save(existingItem)
    } else {
      // Create new CartItem
      const newItem = this.cartItemRepo.create({
        cart,
        product,
        quantity,
        referralLink,
        price: product.price * quantity,
      })

      // If you want to save properties, add them here (not covered fully in this snippet)

      await this.cartItemRepo.save(newItem)
      cart.items.push(newItem)
    }

    return cart
  }

  async updateItemQuantity(
    userId: string,
    productId: string,
    quantity: number = 1
  ) {
    const item = await this.getItemForUser(userId, productId)

    if (!item) {
      const newItem = this.addItem(userId, productId, quantity)
      return newItem
    }
    item.quantity = Number(quantity)
    
    item.price = item.product.price * quantity
    await this.cartItemRepo.save(item)
    return item
  }

  async getItemForUser(userId: string, productId: string) {
    const cart = await this.getCartByUser(userId, Lang.en)

    if (!cart) throw new TranslatableException("errors.notFound", null, 404)
    if (cart.items.length === 0) return null
    const item = cart.items.find((i) => i.product.id === productId)
    if (!item)
      throw new TranslatableException(
        "errors.resource_not_found",
        { resource: "Cart item" },
        404
      )
    return item
  }
  // Remove a cart item by ID (only if belongs to user)
  async removeItem(userId: string, productId: string): Promise<void> {
    const item = await this.getItemForUser(userId, productId)

    if (!item) return
    await this.cartItemRepo.remove(item)
  }

  // Clear all items from cart
  async clearCart(userId: string): Promise<void> {
    const cart = await this.getCartByUser(userId, Lang.en) // Assuming Lang.EN is the default language
    if (!cart) return
    if (cart.items.length === 0) return
    await this.cartItemRepo.remove(cart.items)
    return
  }

  async syncCart(userId: string, localCart: SyncCartDto, lang: Lang) {
    const client = await this.clientRepo.findOne({
      where: { user: { id: userId } },
    })
    if (!client) {
      throw new NotFoundException(`Client not found for user ${userId}`)
    }

    const serverCart = await this.cartRepo
      .createQueryBuilder("cart")
      .leftJoinAndSelect("cart.items", "item")
      .leftJoinAndSelect("item.product", "product")
      .leftJoinAndSelect(
        "product.translations",
        "product_translation",
        "product_translation.lang = :lang",
        { lang }
      )
      .leftJoinAndSelect("item.properties", "property")
      .leftJoinAndSelect("property.value", "property_value")
      .leftJoinAndSelect(
        "property_value.translations",
        "property_value_translation",
        "property_value_translation.lang = :lang",
        { lang }
      )
      .where("cart.clientId = :clientId", { clientId: client.id })
      .getOne()

    if (!serverCart) {
      const newCart = this.cartRepo.create({
        client,
        items: localCart.items.map((i) => ({
          product: { id: i.productId },
          quantity: i.quantity,
          // lastModified: i.lastModified,
          deleted: i.deleted ?? false,
          preice: 0, //temp fix
          properties: (i.propertyValueIds ?? []).map((pvId) =>
            this.cartItemPropRepo.create({ value: { id: pvId } })
          ),
        })),
      })
      return await this.cartRepo.save(newCart)
    }

    // Merge logic
    for (const localItem of localCart.items) {
      const existing = serverCart.items.find((i) => {
        // Compare by product and property values
        const serverPropertyIds = i.properties.map((p) => p.value.id).sort()
        const localPropertyIds = (localItem.propertyValueIds ?? []).sort()
        return (
          i.product.id === localItem.productId &&
          JSON.stringify(serverPropertyIds) === JSON.stringify(localPropertyIds)
        )
      })

      if (!existing) {
        serverCart.items.push(
          this.cartItemRepo.create({
            product: { id: localItem.productId },
            quantity: localItem.quantity,
            // lastModified: localItem.lastModified,
            deleted: localItem.deleted ?? false,
            price: 0,
            properties: (localItem.propertyValueIds ?? []).map((pvId) =>
              this.cartItemPropRepo.create({ value: { id: pvId } })
            ),
          })
        )
      } else {
        // Both exist → compare lastModified
        // if (new Date(localItem.lastModified) > existing.lastModified) {
        //   existing.quantity = localItem.quantity
        //   existing.deleted = localItem.deleted ?? false
        //   existing.lastModified = new Date(localItem.lastModified)
        // }
      }
    }
    await this.cartRepo.save(serverCart)
    const c = await this.cartRepo
      .createQueryBuilder("cart")
      .leftJoinAndSelect("cart.items", "item")
      .leftJoinAndSelect("item.product", "product")
      .leftJoinAndSelect(
        "product.translations",
        "product_translation",
        "product_translation.lang = :lang",
        { lang }
      )
      .leftJoinAndSelect("item.properties", "property")
      .leftJoinAndSelect("property.value", "property_value")
      .leftJoinAndSelect(
        "property_value.translations",
        "property_value_translation",
        "property_value_translation.lang = :lang",
        { lang }
      )
      .where("cart.clientId = :clientId", { clientId: client.id })
      .getOne()

    return c
  }
}
