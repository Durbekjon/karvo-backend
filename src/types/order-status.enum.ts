// src/types/order-status.enum.ts
export enum OrderStatus {
  REJECTED = "rejected",
  DELIVERED = "delivered",
  DELIVERING = "delivering",
  READY_FOR_DELIVERY = "ready_for_delivery", // Yetkazishga tayyor
  PENDING = "pending",
  NEW = "new",
  HOLD = "hold", // vaqtincha to'xtatilgan (hold)
  ARCHIVED = "archived", // arxivlangan
  CALLBACK = "callback", // qayta qo'ng'iroq (callback kerak)
  RETURNED = "returned", // qaytarilgan
}
