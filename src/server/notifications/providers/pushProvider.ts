import OneSignal from "onesignal-node";
import { NotificationPayload, NotificationResult } from "@/server/notifications/types";
import { logger } from "@/server/logger";

const hasConfig = Boolean(process.env.ONESIGNAL_APP_ID && process.env.ONESIGNAL_API_KEY);

const client = hasConfig
  ? new OneSignal.Client(process.env.ONESIGNAL_APP_ID!, process.env.ONESIGNAL_API_KEY!)
  : null;

export class PushProvider {
  async send(payload: NotificationPayload): Promise<NotificationResult> {
    if (!hasConfig || !client) {
      logger.warn("OneSignal not configured. Skipping push send", { to: payload.to.pushId });
      return { delivered: false, channel: payload.channel, error: "Missing OneSignal config" };
    }

    if (!payload.to.pushId) {
      return { delivered: false, channel: payload.channel, error: "Missing push recipient" };
    }

    try {
      const response = (await client.createNotification({
        include_external_user_ids: [payload.to.pushId],
        headings: { en: payload.subject },
        contents: { en: payload.body },
      })) as { id?: string };

      return {
        delivered: true,
        channel: payload.channel,
        providerMessageId: response?.id,
      };
    } catch (error) {
      logger.error("Push notification failed", { error });
      return { delivered: false, channel: payload.channel, error: (error as Error).message };
    }
  }
}
