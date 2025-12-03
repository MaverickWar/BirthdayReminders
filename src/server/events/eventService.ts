import { EventType } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { EventInput } from "@/lib/validation";
import { reminderService } from "@/server/reminders/reminderService";
import { logger } from "@/server/logger";

const FREE_EVENT_LIMIT = 10;

export class EventService {
  async list(userId: string) {
    return prisma.event.findMany({
      where: { userId },
      include: { reminderSettings: true },
      orderBy: { eventDate: "asc" },
    });
  }

  async summary(userId: string) {
    const [upcoming, reminders, subscription] = await Promise.all([
      prisma.event.findMany({
        where: { userId },
        orderBy: { eventDate: "asc" },
        take: 5,
      }),
      prisma.reminderJob.findMany({
        where: { event: { userId } },
        orderBy: { scheduledFor: "asc" },
        take: 5,
        include: {
          event: true,
        },
      }),
      prisma.subscription.findUnique({ where: { userId } }),
    ]);

    const totalEvents = await prisma.event.count({ where: { userId } });

    return {
      totalEvents,
      subscription,
      upcomingEvents: upcoming,
      upcomingReminders: reminders,
    };
  }

  async create(userId: string, input: EventInput) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    const currentEvents = await prisma.event.count({ where: { userId } });
    if (user.subscriptionPlan === "FREE" && currentEvents >= FREE_EVENT_LIMIT) {
      throw new Error("Free tier limited to 10 events. Upgrade to add more.");
    }

    const reminderSettings = input.reminderSettings.length
      ? input.reminderSettings
      : [
          {
            offsetDays: 2,
            offsetHours: 0,
            channels: ["EMAIL"],
            messageTemplate: "",
            sendTimeLocal: "09:00",
          },
        ];

    const event = await prisma.event.create({
      data: {
        userId,
        title: input.title,
        eventType: input.eventType ?? EventType.CUSTOM,
        eventDate: new Date(input.eventDate),
        timezone: input.timezone,
        isAllDay: input.isAllDay ?? true,
        isRecurring: input.isRecurring ?? false,
        recurrenceType: input.recurrenceType ?? "NONE",
        recurrenceRule: input.recurrenceRule,
        notes: input.notes,
        giftIdeas: input.giftIdeas,
        heroImageUrl: input.heroImageUrl,
        themeAccent: input.themeAccent,
        reminderSettings: {
          create: reminderSettings.map((setting) => ({
            offsetDays: setting.offsetDays,
            offsetHours: setting.offsetHours,
            channels: setting.channels,
            messageTemplate: setting.messageTemplate,
            sendTimeLocal: setting.sendTimeLocal ?? "09:00",
          })),
        },
      },
      include: { reminderSettings: true },
    });

    await reminderService.rebuildEventSchedule(event.id);
    return event;
  }

  async update(userId: string, eventId: string, input: Partial<EventInput>) {
    const event = await prisma.event.findFirst({ where: { id: eventId, userId }, include: { reminderSettings: true } });
    if (!event) {
      throw new Error("Event not found");
    }

    const updated = await prisma.event.update({
      where: { id: eventId },
      data: {
        title: input.title ?? event.title,
        eventType: input.eventType ?? event.eventType,
        eventDate: input.eventDate ? new Date(input.eventDate) : event.eventDate,
        timezone: input.timezone ?? event.timezone,
        isRecurring: input.isRecurring ?? event.isRecurring,
        recurrenceType: input.recurrenceType ?? event.recurrenceType,
        recurrenceRule: input.recurrenceRule ?? event.recurrenceRule,
        notes: input.notes ?? event.notes,
        giftIdeas: input.giftIdeas ?? event.giftIdeas,
        heroImageUrl: input.heroImageUrl ?? event.heroImageUrl,
        themeAccent: input.themeAccent ?? event.themeAccent,
        reminderSettings: input.reminderSettings
          ? {
              deleteMany: {},
              create: input.reminderSettings.map((setting) => ({
                offsetDays: setting.offsetDays,
                offsetHours: setting.offsetHours,
                channels: setting.channels,
                messageTemplate: setting.messageTemplate,
                sendTimeLocal: setting.sendTimeLocal ?? "09:00",
              })),
            }
          : undefined,
      },
      include: { reminderSettings: true },
    });

    await reminderService.rebuildEventSchedule(eventId);
    return updated;
  }

  async remove(userId: string, eventId: string) {
    const existing = await prisma.event.findFirst({ where: { id: eventId, userId } });
    if (!existing) {
      throw new Error("Event not found");
    }

    await prisma.event.delete({ where: { id: eventId } });
  }
}

export const eventService = new EventService();
