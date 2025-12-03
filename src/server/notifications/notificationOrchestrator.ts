import { ReminderChannel } from "@prisma/client";
import { EmailProvider } from "@/server/notifications/providers/emailProvider";
import { SmsProvider } from "@/server/notifications/providers/smsProvider";
import { PushProvider } from "@/server/notifications/providers/pushProvider";
import { NotificationPayload, NotificationResult } from "@/server/notifications/types";

const emailProvider = new EmailProvider();
const smsProvider = new SmsProvider();
const pushProvider = new PushProvider();

export const sendNotification = async (payload: NotificationPayload): Promise<NotificationResult> => {
  switch (payload.channel) {
    case ReminderChannel.EMAIL:
      return emailProvider.send(payload);
    case ReminderChannel.SMS:
      return smsProvider.send(payload);
    case ReminderChannel.PUSH:
    case ReminderChannel.IN_APP:
      return pushProvider.send(payload);
    default:
      return { delivered: false, channel: payload.channel, error: "Unsupported channel" };
  }
};
