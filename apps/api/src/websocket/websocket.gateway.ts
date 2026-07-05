import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
@Injectable()
export class AppWebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    const wsId = client.handshake.query.wsId as string;
    if (wsId) {
      client.join(`workspace:${wsId}`);
      console.log(`Client ${client.id} connected to workspace:${wsId}`);
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client ${client.id} disconnected`);
  }

  broadcastConversationUpdate(wsId: string, payload: any) {
    this.server.to(`workspace:${wsId}`).emit('conversation_updated', payload);
  }
}
