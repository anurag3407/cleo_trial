import { Controller, Get, Post, Body, Param, Res, HttpException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

@Controller('api/public')
export class PublicController {
  
  @Get('hosted/:slug')
  async getHostedConfig(@Param('slug') slug: string) {
    // In reality, this would query the DB for the workspace's bot config
    if (slug === 'glow-salon') {
      return { botKey: 'demo-key', name: 'Glow Salon', welcome: 'Hi!', theme: 'light' };
    }
    throw new HttpException('Not found', HttpStatus.NOT_FOUND);
  }

  @Post('demo/train')
  async demoTrain(@Body() body: { url: string }) {
    // 60s budget mini-crawl logic would go here
    // For now we simulate success or failure based on the URL
    if (body.url.includes('fail')) {
      return { error: 'crawl_failed' };
    }
    return {
      demoId: 'demo-123',
      businessName: 'Your Business',
      suggestedQuestions: ['What are your hours?', 'Do you have pricing?']
    };
  }

  @Post('demo/chat')
  async demoChat(@Body() body: { demoId: string, text: string, history: any[] }, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Simulate SSE response
    res.write(`data: ${JSON.stringify({ text: "I'm a demo bot! I read your site." })}\n\n`);
    
    setTimeout(() => {
      res.end();
    }, 1000);
  }
}
