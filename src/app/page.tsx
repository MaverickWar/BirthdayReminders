import { CalendarHeart, Gift, MailCheck, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { NavBar } from "@/components/layout/NavBar";
import { Footer } from "@/components/layout/Footer";
import { HeroCta } from "@/components/marketing/HeroCta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const features = [
  {
    title: "Context-rich reminders",
    description: "Attach notes, traditions, and gift ideas so reminders arrive with emotional intelligence.",
    icon: CalendarHeart,
  },
  {
    title: "Multi-channel delivery",
    description: "Send beautifully formatted reminders via SendGrid email, Twilio SMS, OneSignal push, or in-app ping.",
    icon: MailCheck,
  },
  {
    title: "Premium personalization",
    description: "Pro tier unlocks unlimited events, custom reminder cadences, and curated gift suggestions.",
    icon: Gift,
  },
];

const channels = [
  {
    label: "Email (SendGrid)",
    body: "Responsive templates with smart merge tags, queued for delivery windows that respect quiet hours.",
  },
  {
    label: "SMS (Twilio)",
    body: "Global SMS with automatic failsafe to in-app notifications when carriers throttle.",
  },
  {
    label: "Push (OneSignal)",
    body: "Lightweight push payloads with deep links straight into the event timeline.",
  },
];

const tiers = [
  {
    name: "Free",
    price: "$0",
    note: "Up to 10 events, email reminders, weekly digest",
    perks: [
      "10 tracked events",
      "Email reminders",
      "Basic gift notes",
      "Weekly digest email",
    ],
  },
  {
    name: "Pro",
    price: "$18",
    note: "Unlimited events, SMS + push, advanced automations",
    perks: [
      "Unlimited events",
      "SMS + Push + in-app",
      "Custom reminder cadences",
      "Priority support",
    ],
    highlighted: true,
  },
];

export default function MarketingPage() {
  return (
    <div className="bg-slate-950 text-white">
      <NavBar />
      <main className="mx-auto flex max-w-6xl flex-col gap-20 px-6 py-16">
        <section className="grid gap-10 md:grid-cols-2" id="hero">
          <div className="space-y-6">
            <Badge variant="outline">Relationship OS for meaningful moments</Badge>
            <h1 className="text-4xl font-semibold leading-tight text-white md:text-5xl">
              Never miss a birthday, anniversary, or cherished tradition again.
            </h1>
            <p className="text-lg text-slate-300">
              LumenDays is a modern SaaS for busy humans. Create rich event profiles, automate reminders, and
              deliver heartfelt notes across email, SMS, push, and in-app channels.
            </p>
            <HeroCta />
            <div className="flex gap-4 text-sm text-slate-400">
              <div>
                <p className="text-2xl font-semibold text-white">92%</p>
                Reminders opened in <span className="text-brand-200">under 3 minutes</span>
              </div>
              <div>
                <p className="text-2xl font-semibold text-white">45+</p>
                industries trust our emotional CRM
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 rounded-[32px] bg-gradient-to-br from-brand-500/40 to-sky-400/20 blur-3xl" />
            <div className="relative rounded-[32px] border border-white/5 bg-white/5 p-6 shadow-2xl">
              <div className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 px-6 py-4">
                <div>
                  <p className="text-sm text-slate-300">Next big moment</p>
                  <p className="text-xl font-semibold">Avery’s 30th Birthday</p>
                  <p className="text-sm text-slate-400">Reminder goes out in 2 days</p>
                </div>
                <Zap className="h-10 w-10 text-brand-300" />
              </div>
              <div className="mt-6 space-y-4">
                {channels.map((channel) => (
                  <div key={channel.label} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                    <p className="text-sm font-semibold">{channel.label}</p>
                    <p className="text-sm text-slate-300">{channel.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="space-y-10">
          <div className="space-y-3">
            <Badge variant="outline">Product pillars</Badge>
            <h2 className="text-3xl font-semibold">Designed for emotional relevance</h2>
            <p className="text-slate-300">
              From onboarding to reminder delivery, every interaction is tuned for personalization, context, and
              reliability.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-3xl border border-white/5 bg-white/5 p-6">
                <feature.icon className="mb-4 h-10 w-10 text-brand-300" />
                <h3 className="text-xl font-semibold">{feature.title}</h3>
                <p className="text-sm text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="channels" className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <Badge variant="outline">Delivery orchestration</Badge>
            <h2 className="text-3xl font-semibold">One event, infinite channels</h2>
            <p className="text-slate-300">
              Configure per-event cadences and fallback rules. Premium users orchestrate sequenced reminders, quiet
              hours, and localized send windows.
            </p>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-300" /> End-to-end encryption + GDPR compliance.
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-sky-300" /> Mobile-ready dashboard + push tokens.
              </div>
            </div>
          </div>
          <div className="space-y-4 rounded-[32px] border border-white/5 bg-white/5 p-6">
            {channels.map((channel) => (
              <div key={channel.label} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                <p className="font-semibold">{channel.label}</p>
                <p className="text-sm text-slate-300">{channel.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="pricing" className="space-y-10">
          <div className="space-y-3">
            <Badge variant="outline">Pricing</Badge>
            <h2 className="text-3xl font-semibold">Freemium with heartfelt upgrades</h2>
            <p className="text-slate-300">
              Start free, then unlock unlimited events, SMS, push, and concierge gifting with Pro.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-[32px] border border-white/5 ${tier.highlighted ? "bg-white/10" : "bg-white/5"} p-8`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-wide text-slate-300">{tier.name}</p>
                    <p className="text-3xl font-semibold">{tier.price} <span className="text-base text-slate-400">/mo</span></p>
                  </div>
                  {tier.highlighted && <Badge variant="success">Most loved</Badge>}
                </div>
                <p className="mt-2 text-sm text-slate-300">{tier.note}</p>
                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-brand-300" /> {perk}
                    </li>
                  ))}
                </ul>
                <Button className="mt-6" variant={tier.highlighted ? "primary" : "secondary"}>
                  {tier.highlighted ? "Upgrade to Pro" : "Stay on Free"}
                </Button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[32px] border border-white/5 bg-white/5 p-10 text-center" id="tour">
          <h2 className="text-3xl font-semibold">Your emotional operating system</h2>
          <p className="mt-3 text-slate-300">
            LumenDays orchestrates onboarding, event modeling, reminders, and delivery so you can show up with heart.
          </p>
          <div className="mt-6 flex justify-center">
            <HeroCta />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
