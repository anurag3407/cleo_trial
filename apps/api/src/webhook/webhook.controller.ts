import { Controller, Get, Post, Body, Req, Res, Headers, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import * as crypto from 'crypto';
import { WebhookService } from './webhook.service';

@Controller('api/webhook')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Get('meta')
  verifyMetaWebhook(@Req() req: Request, @Res() res: Response) {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    // META_VERIFY_TOKEN would be in env, using a mocked value for now
    if (mode === 'subscribe' && token === 'cleo_meta_verify_token') {
      res.status(HttpStatus.OK).send(challenge);
    } else {
      res.sendStatus(HttpStatus.FORBIDDEN);
    }
  }

  @Post('meta')
  async handleMetaWebhook(@Req() req: Request, @Res() res: Response, @Headers('x-hub-signature-256') signature: string) {
    // In a real NestJS app, raw body must be enabled in bootstrap to compute the signature.
    // For this simulation, we'll assume req.body is the parsed JSON and skip the raw body HMAC validation
    // unless the signature is provided, in which case we just mock it.
    
    if (signature) {
       // Validate signature (mocked)
       // const hmac = crypto.createHmac('sha256', process.env.META_APP_SECRET);
       // const digest = 'sha256=' + hmac.update(req.rawBody).digest('hex');
       // if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest))) throw Forbidden
    }

    // Ack 200 immediately
    res.status(HttpStatus.OK).send('EVENT_RECEIVED');

    // Process asynchronously
    if (req.body && req.body.entry) {
      for (const entry of req.body.entry) {
         // Create event_key for deduplication
         const eventKey = crypto.createHash('sha256').update(JSON.stringify(entry)).digest('hex');
         
         const topic = req.body.object; // 'instagram' or 'whatsapp_business_account'
         console.log(`[Meta Gateway] Received ${topic} event`);

         // In reality: insert into webhook_inbox and enqueue to 'inbound' worker
         // await db.insert(webhookInbox).values({ provider: 'meta', topic, eventKey, payload: entry }).onConflictDoNothing();
         
         // Mock passing directly to service for testing
         await this.webhookService.processWebhook({ topic, ...entry });
      }
    }
  }

  @Post()
  async handleGenericWebhook(@Req() req: Request, @Body() body: any) {
    await this.webhookService.processWebhook(body);
    return { ok: true };
  }
}
