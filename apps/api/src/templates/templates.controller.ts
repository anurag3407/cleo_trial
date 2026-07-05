import { Controller, Post, Body, Req, Param, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { dbAdmin, automations, knowledgeSources, documents, memberships } from '@cleo/db';
import { eq, and } from 'drizzle-orm';

@Controller('api/workspaces/:wsId/templates')
export class TemplatesController {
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

  @Post('apply')
  async applyTemplate(
    @Req() req: Request, 
    @Param('wsId') wsId: string,
    @Body() body: { vertical: string }
  ) {
    await this.verifyAccess(req, wsId);

    const { vertical } = body;

    // We hardcode the 5 industry payloads here
    let newAutomations = [];
    let newKnowledge = [];

    if (vertical === 'salon') {
      newAutomations = [
        { name: "Booking Qualifier", trigger: { type: "intent", value: "book_appointment" }, actions: [{ type: "send_message", text: "What service are you looking for?" }], enabled: true },
        { name: "After-Hours Auto-Responder", trigger: { type: "time", value: "outside_business_hours" }, actions: [{ type: "send_message", text: "We are currently closed but will get back to you soon!" }], enabled: true }
      ];
      newKnowledge = [
        { title: "Pricing & Services", content: "Haircut: $50\nColor: $120\nBalayage: $150\nWe require 24 hours notice for cancellations." }
      ];
    } else if (vertical === 'realtor') {
      newAutomations = [
        { name: "Lead Qualification", trigger: { type: "intent", value: "buy_house" }, actions: [{ type: "send_message", text: "Are you pre-approved for a mortgage?" }], enabled: true }
      ];
      newKnowledge = [
        { title: "Active Listings FAQ", content: "123 Main St: 3 bed 2 bath $450k\n456 Oak Ave: 4 bed 3 bath $650k" }
      ];
    } else if (vertical === 'coach') {
      newAutomations = [
        { name: "Discovery Call Setup", trigger: { type: "intent", value: "coaching_inquiry" }, actions: [{ type: "send_message", text: "I'd love to chat. Here is my booking link!" }], enabled: true }
      ];
      newKnowledge = [
        { title: "Programs", content: "1-on-1 Coaching: $1000/mo\nGroup Coaching: $300/mo" }
      ];
    } else if (vertical === 'restaurant') {
      newAutomations = [
        { name: "Reservation Flow", trigger: { type: "intent", value: "book_table" }, actions: [{ type: "send_message", text: "For how many people and what time?" }], enabled: true }
      ];
      newKnowledge = [
        { title: "Menu & Hours", content: "Open 5PM - 10PM\nSignature Dish: Truffle Pasta $25\nVegan options available." }
      ];
    } else if (vertical === 'e-com') {
      newAutomations = [
        { name: "Order Status Check", trigger: { type: "intent", value: "where_is_order" }, actions: [{ type: "send_message", text: "Please provide your order number." }], enabled: true },
        { name: "Return Policy", trigger: { type: "intent", value: "return_item" }, actions: [{ type: "send_message", text: "We accept returns within 30 days." }], enabled: true }
      ];
      newKnowledge = [
        { title: "Shipping & Returns", content: "Free shipping over $50. Returns accepted within 30 days of purchase if unused." }
      ];
    } else {
      throw new Error("Invalid vertical");
    }

    // Insert Automations
    if (newAutomations.length > 0) {
      await dbAdmin.insert(automations).values(
        newAutomations.map(a => ({
          workspaceId: wsId,
          name: a.name,
          trigger: a.trigger,
          actions: a.actions,
          enabled: a.enabled,
          stats: { started: 0, completed: 0, converted: 0 }
        }))
      );
    }

    // Insert Knowledge Sources
    for (const kb of newKnowledge) {
      const [source] = await dbAdmin.insert(knowledgeSources).values({
        workspaceId: wsId,
        name: kb.title,
        type: 'file',
      }).returning();

      await dbAdmin.insert(documents).values({
        sourceId: source.id,
        title: kb.title,
        content: kb.content
      });
    }

    return { success: true };
  }
}
