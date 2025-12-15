/**
 * Telegram utility for sending notifications and errors to a chat.
 * Used by services (e.g., errorService) to send fire-and-forget alerts.
 * Relies on client-side env vars; move server-side for stronger security in production.
 * Requires VITE_TELEGRAM_BOT_TOKEN and VITE_TELEGRAM_CHAT_ID to be present.
 * Extend by adding new helpers that call `sendMessage`; keep messages concise.
 */

const TELEGRAM_BOT_TOKEN = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = import.meta.env.VITE_TELEGRAM_CHAT_ID;

interface TelegramMessage {
  text: string;
  userId?: string;
  email?: string;
  context?: string;
}

/**
 * Sends a message to Telegram
 * Fails silently to prevent breaking the app if Telegram is unavailable
 */
export const telegramService = {
  async sendMessage(message: TelegramMessage): Promise<void> {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      console.warn('[Telegram] Missing credentials - skipping notification');
      return;
    }

    try {
      const formattedText = [
        message.context && `🔔 ${message.context}`,
        message.text,
        message.userId && `\n👤 User ID: ${message.userId}`,
        message.email && `📧 Email: ${message.email}`,
      ]
        .filter(Boolean)
        .join('\n');

      const telegramApiUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
      const response = await fetch(telegramApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: formattedText,
          parse_mode: 'HTML',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('[Telegram] Failed to send message:', errorData);
      }
    } catch (error) {
      // Fail silently - don't break the app if Telegram is down
      console.error('[Telegram] Error sending message:', error);
    }
  },

  async sendError(error: unknown, context?: string, userId?: string, email?: string): Promise<void> {
    const message = error instanceof Error ? error.message : String(error);
    await this.sendMessage({
      text: `❌ <b>Error</b>\n${message}`,
      context: context || 'Application Error',
      userId,
      email,
    });
  },

  async sendFeedback(message: string, userId: string, email: string): Promise<void> {
    await this.sendMessage({
      text: `💬 <b>User Feedback</b>\n\n${message}`,
      context: 'Feedback Form',
      userId,
      email,
    });
  },
};

