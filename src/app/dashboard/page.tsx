"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarHeart, Loader2, Trash2 } from "lucide-react";
import { z } from "zod";
import { eventInputSchema, preferencesSchema } from "@/lib/validation";
import { useApiClient } from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { formatDateShort, formatRelative } from "@/lib/utils";

const eventTypes = [
  { value: "BIRTHDAY", label: "Birthday" },
  { value: "ANNIVERSARY", label: "Anniversary" },
  { value: "HOLIDAY", label: "Holiday" },
  { value: "PET_DAY", label: "Pet Day" },
  { value: "MEMORIAL", label: "Memorial" },
  { value: "CUSTOM", label: "Custom" },
];

type EventFormValues = z.input<typeof eventInputSchema>;
type PreferencesFormValues = z.input<typeof preferencesSchema>;
type PreferencesShape = z.output<typeof preferencesSchema>;

const channelOptions = [
  { value: "EMAIL", label: "Email" },
  { value: "SMS", label: "SMS" },
  { value: "PUSH", label: "Push" },
];

export default function DashboardPage() {
  const { user, authLoading, signIn } = useAuth();
  const api = useApiClient();
  const queryClient = useQueryClient();

  const dashboardQuery = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.get<{ user: unknown; summary: any }>("/dashboard"),
    enabled: Boolean(user),
  });

  const eventsQuery = useQuery({
    queryKey: ["events"],
    queryFn: () => api.get<{ events: any[] }>("/events"),
    enabled: Boolean(user),
  });

  const preferencesQuery = useQuery({
    queryKey: ["preferences"],
    queryFn: () => api.get<{ preferences: PreferencesShape }>("/preferences"),
    enabled: Boolean(user),
  });

  const defaultTimezone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    [],
  );

  const eventForm = useForm<EventFormValues>({
    resolver: zodResolver(eventInputSchema),
    defaultValues: {
      title: "",
      eventType: "BIRTHDAY",
      eventDate: "",
      timezone: defaultTimezone,
      isRecurring: false,
      recurrenceType: "NONE",
      reminderSettings: [
        {
          offsetDays: 2,
          offsetHours: 0,
          channels: ["EMAIL"],
          messageTemplate: "",
          sendTimeLocal: "09:00",
        },
      ],
    },
  });

  const preferencesForm = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      timezone: defaultTimezone,
      defaultChannels: ["EMAIL"],
      leadDays: 2,
      leadHours: 0,
    },
  });

  useEffect(() => {
    if (preferencesQuery.data?.preferences) {
      preferencesForm.reset(preferencesSchema.parse(preferencesQuery.data.preferences));
    }
  }, [preferencesQuery.data, preferencesForm]);

  const createEvent = useMutation({
    mutationFn: (payload: z.output<typeof eventInputSchema>) => api.post<{ event: any }>("/events", payload),
    onSuccess: () => {
      toast.success("Event created");
      eventForm.reset();
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteEvent = useMutation({
    mutationFn: (eventId: string) => api.del(`/events/${eventId}`),
    onSuccess: () => {
      toast.success("Event deleted");
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const updatePreferences = useMutation({
    mutationFn: (payload: z.output<typeof preferencesSchema>) => api.patch("/preferences", payload),
    onSuccess: () => {
      toast.success("Reminder preferences saved");
      queryClient.invalidateQueries({ queryKey: ["preferences"] });
    },
  });

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-200" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-3xl font-semibold text-white">Sign in to access your reminders</h1>
        <p className="text-slate-300">Use Google or email via Firebase Auth to unlock the dashboard.</p>
        <Button onClick={signIn}>Continue</Button>
      </div>
    );
  }

  const upcomingReminders = dashboardQuery.data?.summary?.upcomingReminders ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-6 py-12">
      <section className="space-y-3">
        <Badge variant="outline">Welcome back</Badge>
        <div className="flex flex-col gap-4 rounded-[32px] border border-white/5 bg-white/5 p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-white">Hey {user.displayName ?? user.email}</h1>
            <p className="text-slate-300">Here is a quick overview of your relationship maintenance cockpit.</p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-white/5 px-6 py-4 text-center">
            <p className="text-sm text-slate-300">Active plan</p>
            <p className="text-xl font-semibold text-white">
              {dashboardQuery.data?.summary?.subscription?.plan ?? "FREE"}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-white/5 bg-white/5 p-6">
          <p className="text-sm text-slate-300">Tracked events</p>
          <p className="mt-2 text-4xl font-semibold">
            {dashboardQuery.data?.summary?.totalEvents ?? 0}
            <span className="ml-2 text-base text-slate-400">/{dashboardQuery.data?.summary?.subscription?.plan === "FREE" ? "10" : "∞"}</span>
          </p>
        </div>
        <div className="rounded-3xl border border-white/5 bg-white/5 p-6">
          <p className="text-sm text-slate-300">Upcoming reminders</p>
          <p className="mt-2 text-4xl font-semibold">{upcomingReminders.length}</p>
        </div>
        <div className="rounded-3xl border border-white/5 bg-white/5 p-6">
          <p className="text-sm text-slate-300">Next event</p>
          {eventsQuery.data?.events?.length ? (
            <p className="mt-2 text-lg font-semibold">
              {eventsQuery.data.events[0].title}
              <span className="block text-sm text-slate-400">
                {formatDateShort(eventsQuery.data.events[0].eventDate, eventsQuery.data.events[0].timezone)}
              </span>
            </p>
          ) : (
            <p className="mt-2 text-slate-400">Add your first event to unlock insights.</p>
          )}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-[32px] border border-white/5 bg-white/5 p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-wide text-slate-300">Create event</p>
              <h2 className="text-2xl font-semibold">Capture a meaningful moment</h2>
            </div>
            <CalendarHeart className="h-10 w-10 text-brand-300" />
          </div>
          <form
            onSubmit={eventForm.handleSubmit((values) => {
              const normalized: EventFormValues = {
                ...values,
                eventDate:
                  typeof values.eventDate === "string" && values.eventDate
                    ? `${values.eventDate}T00:00:00`
                    : values.eventDate,
              };
              const parsed = eventInputSchema.parse(normalized);
              createEvent.mutate(parsed);
            })}
            className="mt-6 grid gap-4 md:grid-cols-2"
          >
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm text-slate-300">Event title</label>
              <Input placeholder="Avery’s 30th" {...eventForm.register("title")}/>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Event type</label>
              <Select {...eventForm.register("eventType")}>
                {eventTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Event date</label>
              <Input type="date" {...eventForm.register("eventDate")} />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Timezone</label>
              <Input placeholder="America/New_York" {...eventForm.register("timezone")} />
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between text-sm text-slate-300">
                Recurring
                <Switch
                  checked={eventForm.watch("isRecurring") ?? false}
                  onChange={(value) => eventForm.setValue("isRecurring", value)}
                />
              </label>
              {eventForm.watch("isRecurring") && (
                <Select {...eventForm.register("recurrenceType")}>
                  <option value="ANNUALLY">Every year</option>
                  <option value="MONTHLY">Every month</option>
                  <option value="CUSTOM_RULE">Custom RRULE</option>
                </Select>
              )}
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm text-slate-300">Notes or gift ideas</label>
              <Textarea rows={3} placeholder="Avery loves local roasters + handwritten cards" {...eventForm.register("notes")} />
            </div>
            <div className="md:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-semibold text-white">Reminder cadence</p>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <div>
                  <label className="text-xs text-slate-400">Days before</label>
                  <Input
                    type="number"
                    min={0}
                    {...eventForm.register("reminderSettings.0.offsetDays", { valueAsNumber: true })}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Send at (HH:MM)</label>
                  <Input type="time" {...eventForm.register("reminderSettings.0.sendTimeLocal")} />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Channel</label>
                  <Select
                    value={eventForm.watch("reminderSettings.0.channels.0")}
                    onChange={(event) =>
                      eventForm.setValue("reminderSettings.0.channels", [event.currentTarget.value as any])
                    }
                  >
                    {channelOptions.map((channel) => (
                      <option key={channel.value} value={channel.value}>
                        {channel.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full" disabled={createEvent.isPending}>
                {createEvent.isPending ? "Scheduling..." : "Save event"}
              </Button>
            </div>
          </form>
        </div>

        <div className="rounded-[32px] border border-white/5 bg-white/5 p-6">
          <p className="text-sm uppercase tracking-wide text-slate-300">Reminder preferences</p>
          <form
            className="mt-4 space-y-4"
            onSubmit={preferencesForm.handleSubmit((values) => {
              const parsed = preferencesSchema.parse(values);
              updatePreferences.mutate(parsed);
            })}
          >
            <div>
              <label className="text-xs text-slate-400">Timezone</label>
              <Input {...preferencesForm.register("timezone")} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm text-slate-200">
              {channelOptions.map((channel) => {
                const checked = preferencesForm.watch("defaultChannels")?.includes(channel.value as any) ?? false;
                return (
                  <label key={channel.value} className={`rounded-2xl border border-white/5 px-3 py-2 ${checked ? "bg-brand-500/20" : "bg-white/5"}`}>
                    <input
                      type="checkbox"
                      className="mr-2"
                      checked={checked}
                      onChange={(event) => {
                        const current = preferencesForm.watch("defaultChannels") ?? [];
                        if (event.target.checked) {
                          preferencesForm.setValue("defaultChannels", [...new Set([...current, channel.value as any])]);
                        } else {
                          preferencesForm.setValue(
                            "defaultChannels",
                            current.filter((c) => c !== channel.value),
                          );
                        }
                      }}
                    />
                    {channel.label}
                  </label>
                );
              })}
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-slate-400">Days before</label>
                <Input type="number" {...preferencesForm.register("leadDays", { valueAsNumber: true })} />
              </div>
              <div className="flex-1">
                <label className="text-xs text-slate-400">Hours before</label>
                <Input type="number" {...preferencesForm.register("leadHours", { valueAsNumber: true })} />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={updatePreferences.isPending}>
              Save defaults
            </Button>
          </form>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-[32px] border border-white/5 bg-white/5 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Event timeline</h2>
            <Badge variant="outline" className="text-xs">
              {eventsQuery.data?.events?.length ?? 0} events
            </Badge>
          </div>
          <div className="mt-6 space-y-4">
            {eventsQuery.data?.events?.length ? (
              eventsQuery.data.events.map((event) => (
                <div key={event.id} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-semibold">{event.title}</p>
                      <p className="text-sm text-slate-300">
                        {formatDateShort(event.eventDate, event.timezone)} · {event.eventType}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      isIconOnly
                      onClick={() => deleteEvent.mutate(event.id)}
                      aria-label="Delete event"
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">{event.notes ?? "No notes yet"}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400">No events yet.</p>
            )}
          </div>
        </div>
        <div className="rounded-[32px] border border-white/5 bg-white/5 p-6">
          <h2 className="text-lg font-semibold">Upcoming reminders</h2>
          <div className="mt-4 space-y-4">
            {upcomingReminders.length ? (
              upcomingReminders.map((reminder: any) => (
                <div key={reminder.id} className="rounded-2xl border border-white/5 bg-white/5 p-4">
                  <p className="text-sm font-semibold">{reminder.event?.title}</p>
                  <p className="text-xs text-slate-400">
                    {formatRelative(reminder.scheduledFor, reminder.event?.timezone)} • {reminder.channels.join(", ")}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400">Create events to see reminder pipeline.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
