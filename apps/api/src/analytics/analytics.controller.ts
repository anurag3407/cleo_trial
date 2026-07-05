import { Controller, Get, Req, Param, Res, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { dbAdmin, conversations, leads, memberships } from '@cleo/db';
import { eq, and } from 'drizzle-orm';

@Controller('api/workspaces/:wsId/analytics')
export class AnalyticsController {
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

  @Get('export')
  async exportAnalytics(@Req() req: Request, @Res() res: Response, @Param('wsId') wsId: string) {
    await this.verifyAccess(req, wsId);
    
    // We will export a simple CSV of recent conversations
    const recentConversations = await dbAdmin.select()
      .from(conversations)
      .where(eq(conversations.workspaceId, wsId))
      .limit(1000);
      
    // Basic CSV formatting
    const header = ['ID', 'Status', 'Controller', 'Needs Attention', 'Assignee ID', 'Created At', 'Notes'];
    const rows = recentConversations.map(c => [
      c.id,
      c.status,
      c.controller,
      c.needsAttention,
      c.assigneeId || '',
      c.createdAt.toISOString(),
      `"${(c.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [header.join(',')]
      .concat(rows.map(row => row.join(',')))
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="analytics-${wsId}.csv"`);
    res.send(csvContent);
  }
}
