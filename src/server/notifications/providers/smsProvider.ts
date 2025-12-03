import twilio from "twilio";
import { NotificationPayload, NotificationResult } from "@/server/notifications/types";
import { logger } from "@/server/logger";

const hasConfig = Boolean(
  process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_MESSAGING_SERVICE_SID,
);

const client =
  hasConfig && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

export class SmsProvider {
  async send(payload: NotificationPayload): Promise<NotificationResult> {
    if (!hasConfig || !client) {
      logger.warn("Twilio not configured. Skipping SMS send", { to: payload.to.phone });
      return { delivered: false, channel: payload.channel, error: "Missing Twilio config" };
    }

    if (!payload.to.phone) {
      return { delivered: false, channel: payload.channel, error: "Missing phone number" };
    }

    try {
      const message = await client.messages.create({
        messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID,
        to: payload.to.phone,
        body: payload.body,
      });

      return { delivered: true, channel: payload.channel, providerMessageId: message.sid };
    } catch (error) {
      logger.error("Twilio send failed", { error });
      return { delivered: false, channel: payload.channel, error: (error as Error).message };
    }
  }
}
