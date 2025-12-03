import sgMail from "@sendgrid/mail";
import { NotificationPayload, NotificationResult } from "@/server/notifications/types";
import { logger } from "@/server/logger";

const apiKey = process.env.SENDGRID_API_KEY;
if (apiKey) {
  sgMail.setApiKey(apiKey);
}

export class EmailProvider {
  async send(payload: NotificationPayload): Promise<NotificationResult> {
    if (!apiKey || !process.env.SENDGRID_FROM_EMAIL) {
      logger.warn("SendGrid not configured. Skipping email send", { to: payload.to.email });
      return { delivered: false, channel: payload.channel, error: "Missing SendGrid config" };
    }

    if (!payload.to.email) {
      return { delivered: false, channel: payload.channel, error: "Missing recipient email" };
    }

    try {
      const [response] = await sgMail.send({
        to: payload.to.email,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: payload.subject,
        text: payload.body,
        html: payload.htmlBody ?? `<p>${payload.body}</p>`,
      });

      return {
        delivered: response.statusCode < 300,
        channel: payload.channel,
        providerMessageId: response.headers["x-message-id"] as string,
      };
    } catch (error) {
      logger.error("SendGrid send failed", { error });
      return { delivered: false, channel: payload.channel, error: (error as Error).message };
    }
  }
}
