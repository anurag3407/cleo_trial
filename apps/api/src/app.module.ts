import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { WorkspacesModule } from './workspaces/workspaces.module';
import { WebhookModule } from './webhook/webhook.module';
import { ConversationsModule } from './conversations/conversations.module';
import { ConnectModule } from './connect/connect.module';
import { PublicController } from './public/public.controller';
import { WebsocketModule } from './websocket/websocket.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { TemplatesModule } from './templates/templates.module';
import { IntegrationsModule } from './integrations/integrations.module';

@Module({
  imports: [AuthModule, WorkspacesModule, WebhookModule, ConversationsModule, ConnectModule, WebsocketModule, AnalyticsModule, TemplatesModule, IntegrationsModule],
  controllers: [AppController, PublicController],
  providers: [AppService],
})
export class AppModule {}
