import { InstagramAdapter } from '@cleo/core';

export async function processMetaInbound(payload: any) {
  console.log(`[Meta Worker] Processing inbound event...`);
  
  // Normalization logic as per P2-4
  if (payload.object === 'instagram') {
    const entry = payload.entry?.[0];
    const igUserId = entry?.id; // The professional account ID
    
    // Check if it's a message or a comment
    if (entry?.messaging) {
      for (const msgEvent of entry.messaging) {
        if (msgEvent.message?.is_echo) continue;
        
        const senderId = msgEvent.sender?.id;
        const text = msgEvent.message?.text;
        const mid = msgEvent.message?.mid;
        
        console.log(`[Meta Worker] Normalized DM from ${senderId} to ${igUserId}: ${text}`);
        
        // Match automation for ig_dm...
        // For simulation, we'll just log and use the adapter        // Handle DMs
        const adapter = new InstagramAdapter('mock-page-token');
        if (msgEvent.message) {
           console.log(`[Meta Worker] Received IG DM from ${senderId}`);
           
           // P2-7 Check for story replies
           if (msgEvent.message.reply_to?.story) {
             console.log(`[Meta Worker] Tagging as story reply for ${senderId}`);
             // DB: Insert conversation with needsAttention=true or tag "story_reply"
           }
           
           await adapter.sendDm('mock-ig-user', senderId, `AI Reply to DM: ${msgEvent.message.text}`);
        }
        
        // P2-7 Mentions
        if (msgEvent.mention) {
           console.log(`[Meta Worker] Received IG mention from ${senderId}`);
           // Mentions create a needs_attention conversation (no auto-reply v1)
           // DB: Insert conversation with needsAttention=true
        }
      }
    } else if (entry?.changes) {
      for (const change of entry.changes) {
        if (change.field === 'comments') {
          const value = change.value;
          if (value.from.id === igUserId) continue; // Skip own replies
          
          console.log(`[Meta Worker] Normalized Comment from ${value.from.id}: ${value.text}`);
          
          // Match automation for ig_comment...
          const adapter = new InstagramAdapter('mock-page-token');
          await adapter.sendCommentReply(value.id, `Public comment reply!`);
          await adapter.sendPrivateReply(igUserId, value.id, `Private DM from comment funnel!`);
        }
      }
    }
  }
}
