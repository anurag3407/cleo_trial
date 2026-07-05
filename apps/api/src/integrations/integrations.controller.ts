import { Controller, Get, Post, Delete, Body, Req, Param, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { dbAdmin, outboundWebhooks, memberships } from '@cleo/db';
import { eq, and } from 'drizzle-orm';
import crypto from 'crypto';

@Controller('api/workspaces/:wsId/integrations')
export class IntegrationsController {
  constructor(private authService: AuthService) {}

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

  @Get('webhooks')
  async getWebhooks(@Req() req: Request, @Param('wsId') wsId: string) {
    await this.verifyAccess(req, wsId);
    return await dbAdmin.select().from(outboundWebhooks).where(eq(outboundWebhooks.workspaceId, wsId));
  }

  @Post('webhooks')
  async createWebhook(
    @Req() req: Request, 
    @Param('wsId') wsId: string,
    @Body() body: { url: string, events: string[] }
  ) {
    await this.verifyAccess(req, wsId);
    
    const secret = 'whsec_' + crypto.randomBytes(24).toString('hex');
    
    const [webhook] = await dbAdmin.insert(outboundWebhooks).values({
      workspaceId: wsId,
      url: body.url,
      secret,
      events: body.events,
      active: true
    }).returning();
    
    return webhook;
  }

  @Delete('webhooks/:id')
  async deleteWebhook(
    @Req() req: Request, 
    @Param('wsId') wsId: string,
    @Param('id') id: string
  ) {
    await this.verifyAccess(req, wsId);
    await dbAdmin.delete(outboundWebhooks).where(and(
      eq(outboundWebhooks.id, id),
      eq(outboundWebhooks.workspaceId, wsId)
    ));
    return { success: true };
  }
}
