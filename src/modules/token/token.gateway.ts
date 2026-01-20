import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets"
import { Server, Socket } from "socket.io"
import { Injectable, Logger } from "@nestjs/common"
import { Token } from "./entities/token.entity"

interface AuthenticatedSocket extends Socket {
  userId?: string
  userRole?: string
}

interface TokenUpdateEvent {
  event: "token_created" | "token_updated" | "token_deleted" | "token_activated"
  token: string
  tokenId: string
  description?: string
  timestamp: Date
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: "*",
  },
  namespace: "/token",
})
export class TokenGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server

  private readonly logger = new Logger(TokenGateway.name)

  afterInit(server: Server) {
    this.logger.log("Token WebSocket Gateway initialized")
  }

  handleConnection(client: AuthenticatedSocket, ...args: any[]) {
    this.logger.log(`Client connected to token gateway: ${client.id}`)

    // Send welcome message
    client.emit("connected", {
      message: "Connected to token management gateway",
      timestamp: new Date(),
    })
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.log(`Client disconnected from token gateway: ${client.id}`)
  }

  @SubscribeMessage("join_token_room")
  handleJoinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { room: string }
  ) {
    const room = data.room || "token_updates"
    client.join(room)
    this.logger.log(`Client ${client.id} joined room: ${room}`)

    client.emit("joined_room", {
      room,
      message: `Joined room: ${room}`,
      timestamp: new Date(),
    })
  }

  @SubscribeMessage("leave_token_room")
  handleLeaveRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { room: string }
  ) {
    const room = data.room || "token_updates"
    client.leave(room)
    this.logger.log(`Client ${client.id} left room: ${room}`)

    client.emit("left_room", {
      room,
      message: `Left room: ${room}`,
      timestamp: new Date(),
    })
  }

  /**
   * Broadcast token creation event
   */
  broadcastTokenCreated(token: Token) {
    const event: TokenUpdateEvent = {
      event: "token_created",
      token: token.token,
      tokenId: token.id,
      description: token.description,
      timestamp: new Date(),
    }

    this.server.emit("token_updated", event)
    this.logger.log(`Broadcasted token created event for token: ${token.id}`)
  }

  /**
   * Broadcast token update event
   */
  broadcastTokenUpdated(token: Token) {
    const event: TokenUpdateEvent = {
      event: "token_updated",
      token: token.token,
      tokenId: token.id,
      description: token.description,
      timestamp: new Date(),
    }

    this.server.emit("token_updated", event)
    this.logger.log(`Broadcasted token updated event for token: ${token.id}`)
  }

  /**
   * Broadcast token deletion event
   */
  broadcastTokenDeleted(tokenId: string) {
    const event: TokenUpdateEvent = {
      event: "token_deleted",
      token: "", // No token value for deleted tokens
      tokenId,
      timestamp: new Date(),
    }

    this.server.emit("token_updated", event)
    this.logger.log(`Broadcasted token deleted event for token: ${tokenId}`)
  }

  /**
   * Broadcast token activation event
   */
  broadcastTokenActivated(token: Token) {
    const event: TokenUpdateEvent = {
      event: "token_activated",
      token: token.token,
      tokenId: token.id,
      description: token.description,
      timestamp: new Date(),
    }

    this.server.emit("token_updated", event)
    this.logger.log(`Broadcasted token activated event for token: ${token.id}`)
  }

  /**
   * Broadcast current active token to all connected clients
   */
  broadcastCurrentToken(token: string, tokenId: string, description?: string) {
    const event: TokenUpdateEvent = {
      event: "token_activated",
      token,
      tokenId,
      description,
      timestamp: new Date(),
    }

    this.server.emit("current_token", event)
    this.logger.log(`Broadcasted current token to all clients`)
  }

  /**
   * Send message to specific room
   */
  sendToRoom(room: string, event: string, data: any) {
    this.server.to(room).emit(event, data)
    this.logger.log(`Sent ${event} to room: ${room}`)
  }

  /**
   * Send message to specific client
   */
  sendToClient(clientId: string, event: string, data: any) {
    this.server.to(clientId).emit(event, data)
    this.logger.log(`Sent ${event} to client: ${clientId}`)
  }

  /**
   * Get connected clients count
   */
  getConnectedClientsCount(): number {
    return this.server.sockets.sockets.size
  }

  /**
   * Get all connected clients
   */
  getConnectedClients(): string[] {
    return Array.from(this.server.sockets.sockets.keys())
  }
}
