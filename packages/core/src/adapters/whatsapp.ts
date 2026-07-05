import { AppError } from '../errors.js';

export class WhatsappAdapter {
  constructor(private readonly accessToken: string) {}

  /**
   * Send a free-form text message.
   * Requires the 24-hour window to be open.
   */
  async sendText(channelId: string, waId: string, text: string) {
    // In reality: POST `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`
    // body: { messaging_product: "whatsapp", to: waId, type: "text", text: { body: text, preview_url: false } }
    
    // Caller is responsible for enforcing the 24h window
    return { success: true, messageId: 'wamid.' + Date.now() };
  }

  /**
   * Send an approved template message.
   * Does NOT require the 24-hour window to be open. Opens a new marketing/utility window.
   */
  async sendTemplate(channelId: string, waId: string, name: string, language: string, components: any[]) {
    // In reality: POST `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`
    // body: { messaging_product: "whatsapp", to: waId, type: "template", template: { name, language: { code: language }, components } }
    
    return { success: true, messageId: 'wamid.' + Date.now() };
  }

  /**
   * Simulate ASR (Voice Note) transcription via Groq/Whisper
   */
  static async transcribeAudio(audioBuffer: Buffer): Promise<string> {
    // Spike: call Groq whisper-large-v3-turbo API
    // Return dummy transcription
    return "This is a transcribed voice note.";
  }
}
