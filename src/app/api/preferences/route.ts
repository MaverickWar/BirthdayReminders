import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { getUserFromRequest } from "@/server/auth/getUserFromRequest";
import { preferencesSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);
    const preferences = await prisma.reminderPreference.findUnique({ where: { userId: user.id } });
    return NextResponse.json({ preferences });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 401 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);
    const payload = await request.json();
    const data = preferencesSchema.partial().parse(payload);

    const updated = await prisma.reminderPreference.upsert({
      where: { userId: user.id },
      update: data,
      create: { userId: user.id, ...data },
    });

    return NextResponse.json({ preferences: updated });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
