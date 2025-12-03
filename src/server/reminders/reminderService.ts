import { Prisma, ReminderChannel, ReminderStatus } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { buildReminderPlan } from "@/server/reminders/reminderPlanner";
import { sendNotification } from "@/server/notifications/notificationOrchestrator";
import { logger } from "@/server/logger";

const reminderBody = (params: {
  eventTitle: string;
  eventDate: Date;
  timezone: string;
  note?: string | null;
}) => {
  const date = params.eventDate.toLocaleString("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  return `Reminder: ${params.eventTitle} is coming up on ${date}. ${params.note ?? ""}`.trim();
};

export class ReminderService {
  async rebuildEventSchedule(eventId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { reminderSettings: true },
    });

    if (!event || !event.reminderSettings.length) {
      return;
    }

    await prisma.reminderJob.deleteMany({
      where: { eventId, status: { in: ["PENDING", "SCHEDULED"] } },
    });

    const plan = buildReminderPlan(event, event.reminderSettings);
    if (!plan.length) return;

    await prisma.reminderJob.createMany({
      data: plan.map((item) => ({
        eventId,
        scheduledFor: item.scheduledFor,
        channels: item.channels,
        payload: item.payload as Prisma.InputJsonValue,
        status: "SCHEDULED",
      })),
    });
  }

  async processDueReminders(batchSize = 25) {
    const jobs = await prisma.reminderJob.findMany({
      where: {
        status: { in: [ReminderStatus.PENDING, ReminderStatus.SCHEDULED] },
        scheduledFor: { lte: new Date() },
      },
      orderBy: { scheduledFor: "asc" },
      take: batchSize,
      include: {
        event: {
          include: {
            user: true,
          },
        },
      },
    });

    for (const job of jobs) {
      try {
        await prisma.reminderJob.update({
          where: { id: job.id },
          data: { status: ReminderStatus.PENDING, attempts: { increment: 1 }, lastAttemptAt: new Date() },
        });

        for (const channel of job.channels as ReminderChannel[]) {
          const result = await sendNotification({
            channel,
            subject: `${job.event.title} reminder`,
            body: reminderBody({
              eventTitle: job.event.title,
              eventDate: job.event.eventDate,
              timezone: job.event.timezone,
              note: job.event.notes,
            }),
            to: {
              email: job.event.user.email,
              phone: job.event.user.phoneNumber ?? undefined,
            },
            metadata: {
              eventId: job.eventId,
              reminderId: job.id,
            },
          });

          await prisma.notificationLog.create({
            data: {
              reminderJobId: job.id,
              channel,
              status: result.delivered ? ReminderStatus.SENT : ReminderStatus.FAILED,
              providerMessage: result.providerMessageId,
              errorMessage: result.error,
            },
          });
        }

        await prisma.reminderJob.update({
          where: { id: job.id },
          data: { status: ReminderStatus.SENT },
        });
      } catch (error) {
        logger.error("Reminder processing failed", { jobId: job.id, error });
        await prisma.reminderJob.update({
          where: { id: job.id },
          data: {
            status: ReminderStatus.FAILED,
            errorMessage: error instanceof Error ? error.message : "Unknown error",
          },
        });
      }
    }
  }
}

export const reminderService = new ReminderService();
