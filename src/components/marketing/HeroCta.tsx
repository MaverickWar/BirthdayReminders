"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export const HeroCta = () => {
  const { user, signIn } = useAuth();

  if (user) {
    return (
      <div className="flex gap-3">
        <Link href="/dashboard">
          <Button>Open dashboard</Button>
        </Link>
        <Link href="#pricing">
          <Button variant="secondary">View pricing</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <Button onClick={signIn}>Start free</Button>
      <Link href="#tour">
        <Button variant="secondary">See product tour</Button>
      </Link>
    </div>
  );
};
