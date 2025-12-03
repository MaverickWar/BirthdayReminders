import { z } from "zod";

export const reminderChannelSchema = z.enum(["EMAIL", "SMS", "PUSH", "IN_APP"]);

export const reminderSettingSchema = z.object({
  offsetDays: z.number().int().min(0).max(365),
  offsetHours: z.number().int().min(0).max(24).default(0),
  channels: z.array(reminderChannelSchema).min(1).default(["EMAIL"]),
  messageTemplate: z.string().max(280).optional().nullable(),
  sendTimeLocal: z
    .string()
    .regex(/^([0-1]\d|2[0-3]):[0-5]\d$/)
    .optional()
    .nullable(),
});

export const eventInputSchema = z.object({
  title: z.string().min(2).max(120),
  eventType: z.enum(["BIRTHDAY", "ANNIVERSARY", "HOLIDAY", "PET_DAY", "MEMORIAL", "CUSTOM"]).default("CUSTOM"),
  eventDate: z.string().or(z.date()),
  timezone: z.string().default("UTC"),
  isAllDay: z.boolean().optional().default(true),
  isRecurring: z.boolean().optional().default(false),
  recurrenceType: z.enum(["NONE", "ANNUALLY", "MONTHLY", "CUSTOM_RULE"]).default("NONE"),
  recurrenceRule: z.string().optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  giftIdeas: z.string().max(500).optional().nullable(),
  heroImageUrl: z.string().url().optional().nullable(),
  themeAccent: z.string().optional().nullable(),
  reminderSettings: reminderSettingSchema.array().default([]),
});

export const preferencesSchema = z.object({
  timezone: z.string().default("UTC"),
  defaultChannels: z.array(reminderChannelSchema).min(1).default(["EMAIL"]),
  leadDays: z.number().int().min(0).max(365).default(2),
  leadHours: z.number().int().min(0).max(23).default(0),
  quietHoursStart: z.number().int().min(0).max(23).nullable().optional(),
  quietHoursEnd: z.number().int().min(0).max(23).nullable().optional(),
});

export type EventInput = z.infer<typeof eventInputSchema>;
export type ReminderSettingInput = z.infer<typeof reminderSettingSchema>;
export type PreferencesInput = z.infer<typeof preferencesSchema>;
