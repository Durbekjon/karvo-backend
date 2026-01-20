export interface AdToTelegramPayload {
  telegramId: string | number;
  messageText: string;
  messagePhotoUrl?: string;
  messageVideoUrl?: string;
  price: string;
  productUrl: string;
}

export interface OrderStatusPayload {
  telegramId: string | number;
  orderId: string | number;
  status: string;
  productName: string;
  // Add other fields that might be needed for order status messages
  customerName?: string;
  amount?: string;
  deliveryAddress?: string;
  estimatedDelivery?: string;
}
