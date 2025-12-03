import { DateTime } from "luxon";
import { Event, EventReminderSetting, ReminderChannel, RecurrenceType } from "@prisma/client";
import { RRule } from "rrule";

const horizonDays = 365;
const maxOccurrences = 24;

const computeOccurrences = (event: Event) => {
  const start = DateTime.fromJSDate(event.eventDate).setZone(event.timezone);
  const now = DateTime.now().setZone(event.timezone);
  const limit = now.plus({ days: horizonDays });

  if (!event.isRecurring || event.recurrenceType === RecurrenceType.NONE) {
    return start >= now.minus({ days: 1 }) ? [start] : [];
  }

  if (event.recurrenceType === RecurrenceType.ANNUALLY) {
    return Array.from({ length: 5 }).map((_, idx) => start.plus({ years: idx }));
  }

  if (event.recurrenceType === RecurrenceType.MONTHLY) {
    return Array.from({ length: 12 }).map((_, idx) => start.plus({ months: idx }));
  }

  if (event.recurrenceType === RecurrenceType.CUSTOM_RULE && event.recurrenceRule) {
    try {
      const rule = RRule.fromString(event.recurrenceRule);
      const dates = rule
        .between(now.toJSDate(), limit.toJSDate(), true)
        .slice(0, maxOccurrences)
        .map((occurrence) => DateTime.fromJSDate(occurrence).setZone(event.timezone));
      return dates;
    } catch (error) {
      console.error("Invalid recurrence rule", error);
      return [];
    }
  }

  return [];
};

export type PlannedReminder = {
  scheduledFor: Date;
  channels: ReminderChannel[];
  payload: {
    messageTemplate?: string | null;
    occurrence: string | null;
  };
};

export const buildReminderPlan = (event: Event, reminderSettings: EventReminderSetting[]): PlannedReminder[] => {
  const occurrences = computeOccurrences(event);
  if (!occurrences.length) {
    return [];
  }

  const now = DateTime.now().setZone(event.timezone);
  const plans: PlannedReminder[] = [];

  occurrences.forEach((occurrence) => {
    reminderSettings.forEach((setting) => {
      const [hours = "09", minutes = "00"] = setting.sendTimeLocal?.split(":") ?? [];
      const sendAt = occurrence.minus({ days: setting.offsetDays, hours: setting.offsetHours }).set({
        hour: Number(hours),
        minute: Number(minutes),
      });

      if (sendAt <= now) {
        return;
      }

      plans.push({
        scheduledFor: sendAt.toJSDate(),
        channels: setting.channels?.length ? setting.channels : [ReminderChannel.EMAIL],
        payload: {
          messageTemplate: setting.messageTemplate,
          occurrence: occurrence.toISO(),
        },
      });
    });
  });

  return plans;
};
