import { Injectable, Logger } from '@nestjs/common';
import { matchAutomations } from '@cleo/core';
import type { Automation } from '@cleo/core';
import { getAnthropicClient, routerConfig } from '@cleo/ai';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  async processWebhook(payload: any) {
    this.logger.log(`Received webhook: ${JSON.stringify(payload)}`);
    
    // Mock extracting message from payload
    const text = payload.text || 'Hello';
    const channelType = payload.channelType || 'website';
    
    // Mock automations list
    const rules: Automation[] = []; 
    
    const matched = matchAutomations(rules, { type: 'web_message' }, {
      isFirstMessage: true,
      now: new Date(),
      text
    });

    if (matched) {
      this.logger.log(`Matched automation: ${matched.name}`);
      // Process actions
      for (const action of matched.actions) {
        if (action.type === 'reply' && action.mode === 'ai') {
          await this.generateAiReply(text);
        }
      }
    } else {
      // Default to AI reply
      await this.generateAiReply(text);
    }
  }

  private async generateAiReply(text: string) {
    this.logger.log(`Generating AI reply for: ${text}`);
    try {
      const client = getAnthropicClient();
      const response = await client.messages.create({
        model: routerConfig.replyStandard.model,
        max_tokens: routerConfig.replyStandard.max_tokens,
        messages: [{ role: 'user', content: text }],
        system: "You are Cleo, a helpful assistant."
      });
      this.logger.log(`AI Reply: ${JSON.stringify(response.content)}`);
    } catch (e: any) {
      this.logger.error(`AI failed: ${e.message}`);
    }
  }
}
