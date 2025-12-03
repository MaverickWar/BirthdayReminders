import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/server/auth/getUserFromRequest";
import { eventService } from "@/server/events/eventService";
import { eventInputSchema, type EventInput } from "@/lib/validation";

export async function PATCH(request: NextRequest, { params }: { params: { eventId: string } }) {
  try {
    const user = await getUserFromRequest(request);
    const payload = await request.json();
    const data = eventInputSchema.partial().parse(payload) as Partial<EventInput>;
    const event = await eventService.update(user.id, params.eventId, data);
    return NextResponse.json({ event });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { eventId: string } }) {
  try {
    const user = await getUserFromRequest(request);
    await eventService.remove(user.id, params.eventId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
