import { NextRequest } from "next/server";
import { prisma } from "@/server/prisma";
import { getFirebaseAdminAuth } from "@/server/auth/firebaseAdmin";
import { logger } from "@/server/logger";

const ensureDefaults = async (userId: string) => {
  await prisma.subscription.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      plan: "FREE",
      status: "TRIALING",
    },
  });

  await prisma.reminderPreference.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      timezone: "UTC",
      defaultChannels: ["EMAIL"],
      leadDays: 2,
    },
  });
};

const createOrUpdateUser = async (params: {
  id: string;
  email: string;
  name?: string | null;
  photoUrl?: string | null;
  phoneNumber?: string | null;
}) => {
  const user = await prisma.user.upsert({
    where: { id: params.id },
    update: {
      email: params.email,
      fullName: params.name ?? undefined,
      photoUrl: params.photoUrl ?? undefined,
      phoneNumber: params.phoneNumber ?? undefined,
    },
    create: {
      id: params.id,
      email: params.email,
      fullName: params.name ?? undefined,
      photoUrl: params.photoUrl ?? undefined,
      phoneNumber: params.phoneNumber ?? undefined,
    },
  });

  await ensureDefaults(user.id);
  return user;
};

const ensureDemoUser = async () => {
  if (!process.env.DEMO_USER_ID) {
    throw new Error("Demo user unavailable. Provide Firebase credentials or DEMO_USER_ID");
  }

  return createOrUpdateUser({
    id: process.env.DEMO_USER_ID,
    email: process.env.DEMO_USER_EMAIL ?? "demo@example.com",
    name: process.env.DEMO_USER_NAME ?? "Demo User",
  });
};

export const getUserFromRequest = async (request: NextRequest) => {
  const authorization = request.headers.get("authorization");
  const demoHeader = request.headers.get("x-demo-user");

  if (!authorization) {
    if (demoHeader || process.env.DEMO_USER_ID) {
      return ensureDemoUser();
    }
    throw new Error("Missing Authorization header");
  }

  const token = authorization.replace("Bearer", "").trim();
  if (!token) {
    throw new Error("Invalid Authorization header");
  }

  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) {
    logger.warn("Firebase Admin missing. Falling back to demo user");
    return ensureDemoUser();
  }

  const decoded = await adminAuth.verifyIdToken(token);
  const email = decoded.email ?? "no-email@users.lumendays";

  return createOrUpdateUser({
    id: decoded.uid,
    email,
    name: decoded.name,
    photoUrl: decoded.picture,
    phoneNumber: decoded.phone_number,
  });
};
