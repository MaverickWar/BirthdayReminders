import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/server/auth/getUserFromRequest";
import { eventService } from "@/server/events/eventService";

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);
    const summary = await eventService.summary(user.id);
    return NextResponse.json({ user, summary });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 401 });
  }
}
