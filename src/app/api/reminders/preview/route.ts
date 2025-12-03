import { NextRequest, NextResponse } from "next/server";
import { Event, EventReminderSetting } from "@prisma/client";
import { eventInputSchema } from "@/lib/validation";
import { getUserFromRequest } from "@/server/auth/getUserFromRequest";
import { buildReminderPlan } from "@/server/reminders/reminderPlanner";

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);
    const payload = await request.json();
    const data = eventInputSchema.parse(payload);

    const event: Event = {
      id: "preview",
      userId: user.id,
      title: data.title,
      eventType: data.eventType,
      eventDate: new Date(data.eventDate),
      timezone: data.timezone,
      isAllDay: data.isAllDay ?? true,
      isRecurring: data.isRecurring ?? false,
      recurrenceType: data.recurrenceType,
      recurrenceRule: data.recurrenceRule ?? null,
      notes: data.notes ?? null,
      giftIdeas: data.giftIdeas ?? null,
      heroImageUrl: data.heroImageUrl ?? null,
      themeAccent: data.themeAccent ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const settings: EventReminderSetting[] = data.reminderSettings.map((setting, index) => ({
      id: `preview-${index}`,
      eventId: event.id,
      offsetDays: setting.offsetDays,
      offsetHours: setting.offsetHours,
      messageTemplate: setting.messageTemplate ?? null,
      channels: setting.channels,
      sendTimeLocal: setting.sendTimeLocal ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const plan = buildReminderPlan(event, settings);
    return NextResponse.json({ plan });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
