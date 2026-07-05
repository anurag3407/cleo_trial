import { Controller, Get, Post, Patch, Body, Req, Param, UnauthorizedException, NotFoundException, Query } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { dbAdmin, conversations, messages, contacts, channels, memberships } from '@cleo/db';
import { AppWebSocketGateway } from '../websocket/websocket.gateway';
import { eq, and, desc } from 'drizzle-orm';

@Controller('api/workspaces/:wsId/conversations')
export class ConversationsController {
  constructor(
    private authService: AuthService,
    private wsGateway: AppWebSocketGateway
  ) {}

  private async verifyAccess(req: Request, wsId: string) {
    const session = await this.authService.auth.api.getSession({
      headers: req.headers as any
    });
    if (!session) throw new UnauthorizedException();
    
    const [membership] = await dbAdmin.select()
      .from(memberships)
      .where(and(eq(memberships.workspaceId, wsId), eq(memberships.userId, session.user.id)));
      
    if (!membership) throw new UnauthorizedException('No access to this workspace');
    return session.user;
  }

  @Get()
  async listConversations(@Req() req: Request, @Param('wsId') wsId: string, @Query('filter') filter?: string) {
    await this.verifyAccess(req, wsId);
    
    // Simplistic fetching - we'll want to add contact and channel info
    const rows = await dbAdmin.select({
      conversation: conversations,
      contact: contacts,
      channel: channels
    })
    .from(conversations)
    .innerJoin(contacts, eq(conversations.contactId, contacts.id))
    .innerJoin(channels, eq(conversations.channelId, channels.id))
    .where(eq(conversations.workspaceId, wsId))
    .orderBy(desc(conversations.updatedAt))
    .limit(50);
    
    return rows.map(r => ({
      ...r.conversation,
      contact: r.contact,
      channel: r.channel
    }));
  }

  @Get(':id/messages')
  async listMessages(@Req() req: Request, @Param('wsId') wsId: string, @Param('id') convId: string) {
    await this.verifyAccess(req, wsId);
    
    // Verify conversation belongs to workspace
    const [conv] = await dbAdmin.select()
      .from(conversations)
      .where(and(eq(conversations.id, convId), eq(conversations.workspaceId, wsId)));
      
    if (!conv) throw new UnauthorizedException('Conversation not found');

    const rows = await dbAdmin.select()
      .from(messages)
      .where(eq(messages.conversationId, convId))
      .orderBy(desc(messages.createdAt))
      .limit(100);
      
    return rows.reverse();
  }

  @Patch(':id/assign')
  async assignConversation(
    @Req() req: Request,
    @Param('wsId') wsId: string,
    @Param('id') convId: string,
    @Body('assigneeId') assigneeId: string | null
  ) {
    await this.verifyAccess(req, wsId);

    const [updated] = await dbAdmin.update(conversations)
      .set({ assigneeId, updatedAt: new Date() })
      .where(and(eq(conversations.id, convId), eq(conversations.workspaceId, wsId)))
      .returning();

    if (!updated) throw new NotFoundException('Conversation not found');
    
    this.wsGateway.broadcastConversationUpdate(wsId, {
      type: 'conversation_assigned',
      conversation: updated
    });
    return updated;
  }

  @Patch(':id/notes')
  async updateNotes(
    @Req() req: Request,
    @Param('wsId') wsId: string,
    @Param('id') convId: string,
    @Body('notes') notes: string
  ) {
    await this.verifyAccess(req, wsId);

    // Business tier enforcement can be added here
    const [updated] = await dbAdmin.update(conversations)
      .set({ notes, updatedAt: new Date() })
      .where(and(eq(conversations.id, convId), eq(conversations.workspaceId, wsId)))
      .returning();

    if (!updated) throw new NotFoundException('Conversation not found');

    this.wsGateway.broadcastConversationUpdate(wsId, {
      type: 'conversation_notes_updated',
      conversation: updated
    });
    return updated;
  }
}
