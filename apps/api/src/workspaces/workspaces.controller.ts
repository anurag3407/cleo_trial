import { Controller, Get, Post, Body, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { dbAdmin, workspaces, memberships } from '@cleo/db';
import { eq } from 'drizzle-orm';

@Controller('api/workspaces')
export class WorkspacesController {
  constructor(private authService: AuthService) {}

  @Get()
  async listWorkspaces(@Req() req: Request) {
    const session = await this.authService.auth.api.getSession({
      headers: req.headers as any
    });
    if (!session) throw new UnauthorizedException();
    
    const rows = await dbAdmin.select({ workspace: workspaces })
      .from(memberships)
      .innerJoin(workspaces, eq(memberships.workspaceId, workspaces.id))
      .where(eq(memberships.userId, session.user.id));
      
    return rows.map(r => r.workspace);
  }

  @Post()
  async createWorkspace(@Req() req: Request, @Body() body: { name: string, slug: string }) {
    const session = await this.authService.auth.api.getSession({
      headers: req.headers as any
    });
    if (!session) throw new UnauthorizedException();
    
    const [workspace] = await dbAdmin.insert(workspaces).values({
      name: body.name,
      slug: body.slug
    }).returning();
    
    await dbAdmin.insert(memberships).values({
      workspaceId: workspace.id,
      userId: session.user.id,
      role: 'owner'
    });
    
    return workspace;
  }
}
