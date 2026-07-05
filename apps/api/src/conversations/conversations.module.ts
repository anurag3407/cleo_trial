import { Module } from '@nestjs/common';
import { ConversationsController } from './conversations.controller';
import { AuthModule } from '../auth/auth.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [AuthModule, WebsocketModule],
  controllers: [ConversationsController],
})
export class ConversationsModule {}
