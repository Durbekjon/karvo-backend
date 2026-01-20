import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets"
import { Server, Socket } from "socket.io"
import { Injectable, Logger } from "@nestjs/common"

interface OrderStatusChangedEvent {
  telegramId: string
  orderId: string
  productName: string
  region: string
  status: "ready_to_ship" | "delivered"
  amount?: number // only for delivered
  timestamp: Date
}

interface ADToTelegramEvent {
  telegramId: string
  messageText: string
  messagePhotoUrl?: string
  messageVideoUrl?: string
  price: number
  productUrl: string
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin:'*',
    credentials: true,
  },
  namespace: "/order-events",
})
export class OrderEventsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server

  private readonly logger = new Logger(OrderEventsGateway.name)

  afterInit(server: Server) {
    this.logger.log("Order Events WebSocket Gateway initialized for BOTS")
  }

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Bot connected to order events gateway: ${client.id}`)
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Bot disconnected from order events gateway: ${client.id}`)
  }

  /**
   * Send order status change to all connected bots
   */
  sendOrderStatusToTelegram(
    telegramId: string,
    event: OrderStatusChangedEvent
  ) {
    if (!this.server) {
      this.logger.warn("WebSocket server not initialized")
      return
    }
    // Emit to all connected clients (bots)
    this.server.emit("order_status_changed", event)

    this.logger.log(
      `Sent order status change to all connected bots for telegram ID: ${telegramId}`
    )
  }

  async sendADToTelegram(telegramId: string, event: ADToTelegramEvent) {
    if (!this.server) {
      this.logger.warn("WebSocket server not initialized")
      return
    }
    this.server.emit("ad_to_telegram", event)
    this.logger.log(`Sent AD to telegram ID: ${telegramId}`)
  }
}
