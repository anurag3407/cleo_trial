import { Controller, Get, Post, Delete, Req, Res, Query, Param, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

@Controller('api/v1/connect')
export class ConnectController {
  
  @Get('instagram/start')
  startInstagramConnect(@Query('wsId') wsId: string, @Res() res: Response) {
    if (!wsId) throw new HttpException('Missing wsId', HttpStatus.BAD_REQUEST);
    // Real implementation would redirect to Facebook OAuth
    const mockState = Buffer.from(JSON.stringify({ wsId })).toString('base64');
    // For this mock, we just redirect directly to our callback with a dummy code
    res.redirect(`/api/v1/connect/instagram/callback?code=mock_code_123&state=${mockState}`);
  }

  @Get('instagram/callback')
  async handleInstagramCallback(@Query('code') code: string, @Query('state') state: string, @Res() res: Response) {
    if (!code || !state) {
      return res.redirect('http://localhost:3000/error');
    }
    
    let wsId: string;
    try {
       const parsedState = JSON.parse(Buffer.from(state, 'base64').toString('utf8'));
       wsId = parsedState.wsId;
    } catch (e) {
       return res.redirect('http://localhost:3000/error');
    }

    // Mock checking if the user has an IG page.
    // If not, redirect with error
    const hasIgPage = true; // Toggle to false to test the pre-flight error state
    
    if (!hasIgPage) {
      return res.redirect(`http://localhost:3000/${wsId}/connect/instagram?error=no_ig_page`);
    }

    // In a real flow, we would store the channel credentials in DB here
    // and subscribe the app to webhooks for this page.

    // Finally, redirect to the dashboard home or automations page
    res.redirect(`http://localhost:3000/${wsId}/home?connected=instagram`);
  }

  @Post('whatsapp/complete')
  async handleWhatsappComplete(@Req() req: Request, @Res() res: Response) {
    const { code, phoneNumberId, wabaId, wsId } = req.body;
    
    if (!code || !phoneNumberId || !wabaId) {
       return res.status(HttpStatus.BAD_REQUEST).json({ error: 'Missing embedded signup fields' });
    }

    // In a real flow: 
    // 1. exchange code -> business token (GET /oauth/access_token)
    // 2. GET /{phoneNumberId}?fields=display_phone_number
    // 3. POST /{wabaId}/subscribed_apps
    // 4. POST /{phoneNumberId}/register {messaging_product:"whatsapp", pin}
    // 5. Insert channel to DB

    console.log(`[WA Connect] Successfully linked WhatsApp. Phone: ${phoneNumberId}, WABA: ${wabaId}`);

    return res.status(HttpStatus.OK).json({ success: true, channelId: 'mock-channel-id' });
  }

  @Delete('workspaces/:wsId/channels/:id')
  async disconnectChannel(@Param('wsId') wsId: string, @Param('id') channelId: string) {
    // Unsubscribe from webhooks and wipe credentials
    return { ok: true };
  }
}
