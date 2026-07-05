import { AppError } from '../errors.js';

export class InstagramAdapter {
  constructor(private readonly pageAccessToken: string) {}

  /**
   * Send a direct message
   */
  async sendDm(igUserId: string, recipientId: string, text: string) {
    // In reality: POST `https://graph.facebook.com/v19.0/${igUserId}/messages`
    // body: { recipient: { id: recipientId }, message: { text } }
    // Enforce 24h messaging window (handled by caller before calling adapter)
    return { success: true, messageId: 'mid.' + Date.now() };
  }

  /**
   * Send a private reply to a comment (this creates a DM thread from a comment)
   */
  async sendPrivateReply(igUserId: string, commentId: string, text: string) {
    // In reality: POST `https://graph.facebook.com/v19.0/${igUserId}/messages`
    // body: { recipient: { comment_id: commentId }, message: { text } }
    return { success: true, messageId: 'mid.' + Date.now() };
  }

  /**
   * Reply publicly to a comment
   */
  async sendCommentReply(commentId: string, text: string) {
    // In reality: POST `https://graph.facebook.com/v19.0/${commentId}/replies`
    // body: { message: text }
    return { success: true, replyId: 'reply.' + Date.now() };
  }

  /**
   * Simulate a token bucket rate limit check
   */
  static async checkPacing(type: 'dm' | 'comment', channelId: string): Promise<boolean> {
    // Real implementation would use Redis to check:
    // dm: 180 / hr
    // comment: 60 / hr
    return true; // allow for now
  }
}
