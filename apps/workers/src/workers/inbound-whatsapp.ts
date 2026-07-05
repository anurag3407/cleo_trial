import { WhatsappAdapter } from '@cleo/core';

export async function processWhatsappInbound(payload: any) {
  console.log(`[WhatsApp Worker] Processing inbound event...`);
  
  if (payload.topic === 'whatsapp_business_account') {
    const changes = payload.changes?.[0];
    const value = changes?.value;
    
    // Check statuses
    if (value?.statuses) {
      for (const status of value.statuses) {
        console.log(`[WhatsApp Worker] Message ${status.id} status updated to: ${status.status}`);
        // In reality: db.update(messages).set({ status: status.status }).where(eq(messages.platformMsgId, status.id))
      }
    }
    
    // Check messages
    if (value?.messages) {
      for (const msg of value.messages) {
        const senderWaId = msg.from;
        const msgType = msg.type;
        const msgId = msg.id;
        
        console.log(`[WhatsApp Worker] Received ${msgType} from ${senderWaId}`);
        
        let normalizedText = '';
        if (msgType === 'text') {
           normalizedText = msg.text?.body || '';
        } else if (msgType === 'audio') {
           normalizedText = '[Audio Message]';
           // P3-6 Voice Notes ASR Spike
           console.log(`[WhatsApp Worker] Triggering ASR pipeline for audio media ID: ${msg.audio?.id}`);
        } else if (msgType === 'image') {
           normalizedText = '[Image]';
        } else if (msgType === 'interactive') {
           normalizedText = msg.interactive?.button_reply?.title || '';
        }

        const adapter = new WhatsappAdapter('mock-token');

        // P3-5 Opt-out check
        if (normalizedText.trim().toUpperCase() === 'STOP') {
           console.log(`[WhatsApp Worker] Contact ${senderWaId} opted out. Updating DB...`);
           // In reality: db.update(contacts).set({ optOut: true }).where(...)
           await adapter.sendText('mock-channel', senderWaId, "You won't hear from us again unless you write first. 👋");
           continue;
        }

        await adapter.sendText('mock-channel', senderWaId, `AI Reply to: ${normalizedText}`);
      }
    }
  }
}
