"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  { href: "#features", label: "Features" },
  { href: "#channels", label: "Channels" },
  { href: "#pricing", label: "Pricing" },
];

export const NavBar = () => {
  const pathname = usePathname();
  const { user, signIn, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 text-lg font-semibold text-white">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-brand-500 to-sky-500" />
          LumenDays
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="transition hover:text-white">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/dashboard">
                <Button variant={pathname === "/dashboard" ? "primary" : "secondary"}>Dashboard</Button>
              </Link>
              <Button variant="ghost" onClick={signOut}>
                Sign out
              </Button>
            </>
          ) : (
            <Button onClick={signIn}>Get started</Button>
          )}
        </div>
      </div>
    </header>
  );
};
