import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/server/auth/getUserFromRequest";
import { eventService } from "@/server/events/eventService";
import { eventInputSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);
    const events = await eventService.list(user.id);
    return NextResponse.json({ events });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 401 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);
    const json = await request.json();
    const data = eventInputSchema.parse(json);
    const event = await eventService.create(user.id, data);
    return NextResponse.json({ event });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: error instanceof Error && error.message.includes("Free tier") ? 402 : 400 },
    );
  }
}
