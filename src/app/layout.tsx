import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { cn } from "@/lib/utils";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "LumenDays | Special Event Reminder Platform",
    template: "%s | LumenDays",
  },
  description:
    "Plan, personalize, and deliver heartfelt reminders for every birthday, anniversary, and milestone across email, SMS, push, and in-app channels.",
  keywords: [
    "reminder app",
    "birthday reminders",
    "event planning",
    "SaaS",
    "Twilio",
    "SendGrid",
    "personal CRM",
  ],
  openGraph: {
    title: "LumenDays — Never miss a meaningful moment again",
    description:
      "A modern SaaS platform for creating special events, scheduling gifts, and automating multi-channel reminders.",
    url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    siteName: "LumenDays",
    locale: "en_US",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn("min-h-screen bg-slate-950 text-slate-50", sans.variable)}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
