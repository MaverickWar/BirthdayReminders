import { ReminderChannel } from "@prisma/client";

export type NotificationPayload = {
  channel: ReminderChannel;
  subject: string;
  body: string;
  htmlBody?: string;
  to: {
    email?: string;
    phone?: string;
    pushId?: string;
  };
  metadata?: Record<string, unknown>;
};

export type NotificationResult = {
  delivered: boolean;
  channel: ReminderChannel;
  providerMessageId?: string;
  error?: string;
};
