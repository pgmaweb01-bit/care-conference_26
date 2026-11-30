import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SendHorizontal, FlaskConical, Users, Search, X, RefreshCw } from "lucide-react";
import { ADMIN_EMAIL, getAuthHeader } from "@/lib/auth";
import { broadcastEmailHTML, textToHtml } from "@/lib/email-template";
import {
  isDeliverableEmail,
  selectRecipients,
  type Audience,
  type PitchApplicationLite,
  type Recipient,
  type RegistrationLite,
} from "@/lib/recipients";

export const Route = createFileRoute("/admin/send-email")({
  component: AdminSendEmail,
});

const AUDIENCES: { value: Audience; label: string }[] = [
  { value: "all", label: "All registrations" },
  { value: "attendees", label: "Attendees only" },
  { value: "speakers", label: "Speakers only" },
  { value: "confirmed", label: "Confirmed registrations" },
  { value: "pitch", label: "Pitch & Demo applicants" },
  { value: "individual", label: "One or more people" },
];

function AdminSendEmail() {
  const [registrations, setRegistrations] = useState<RegistrationLite[]>([]);
  const [pitchApplications, setPitchApplications] = useState<PitchApplicationLite[]>([]);
  const [audience, setAudience] = useState<Audience>("all");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState<"bulk" | "test" | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [selectedPeople, setSelectedPeople] = useState<Recipient[]>([]);
  const [search, setSearch] = useState("");
  const [svcStatus, setSvcStatus] = useState<{ configured: boolean; from: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setRefreshing(true);
    try {
      const stamp = Date.now();
      const [recipientsRes, svcRes] = await Promise.all([
        fetch(`/api/admin/recipients?t=${stamp}`, {
          cache: "no-store",
          headers: { "x-admin-auth": getAuthHeader() },
        }),
        fetch(`/api/admin/send-email?t=${stamp}`, {
          cache: "no-store",
          headers: { "x-admin-auth": getAuthHeader() },
        }),
      ]);
      if (!recipientsRes.ok) {
        throw new Error(`Recipient refresh failed (${recipientsRes.status})`);
      }
      const data = await recipientsRes.json();
      setRegistrations(data.registrations ?? []);
      setPitchApplications(data.pitchApplications ?? []);
      setLastRefreshed(data.generatedAt ?? new Date().toISOString());
      if (svcRes.ok) setSvcStatus(await svcRes.json());
    } catch (err) {
      console.error("Failed to refresh recipients:", err);
      setToast({ message: "Could not refresh the recipient list", type: "error" });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  // A page left open overnight must not send to yesterday's recipient list.
  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void fetchData();
    };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [fetchData]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const allPeople = useMemo(() => {
    const args = { registrations, pitchApplications, selectedPeople: [] };
    const list = [
      ...selectRecipients({ ...args, audience: "all" }).recipients,
      ...selectRecipients({ ...args, audience: "pitch" }).recipients,
    ];
    const seen = new Set<string>();
    const deduped = list.filter((p) => {
      if (seen.has(p.email)) return false;
      seen.add(p.email);
      return true;
    });
    return deduped.sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [registrations, pitchApplications]);

  const searchResults = useMemo(() => {
    const q = search.trim();
    if (!q) return [];
    const ql = q.toLowerCase();
    const matched = allPeople
      .filter(
        (p) =>
          p.fullName.toLowerCase().includes(ql) ||
          p.email.toLowerCase().includes(ql) ||
          (p.registrationId ?? "").toLowerCase().includes(ql),
      )
      .slice(0, 50);
    const exactEmail = allPeople.some((p) => p.email.toLowerCase() === ql);
    if (isDeliverableEmail(q) && !exactEmail) {
      return [{ email: q, fullName: q }, ...matched];
    }
    return matched;
  }, [search, allPeople]);

  const { recipients, skipped: skippedCount } = useMemo(
    () =>
      selectRecipients({
        audience,
        registrations,
        pitchApplications,
        selectedPeople,
      }),
    [audience, registrations, pitchApplications, selectedPeople],
  );

  const sample = recipients[0];
  const previewHtml = useMemo(
    () =>
      broadcastEmailHTML({
        subject: subject.trim() || "Thank you for joining us at The Care Conference 2026",
        fullName: sample?.fullName || "Delegate",
        bodyHtml: textToHtml(
          message.trim() ||
            "Your message will appear here. Start typing on the left to see a live preview of the email your recipients will receive.",
        ),
      }),
    [subject, message, sample],
  );

  const canSend =
    Boolean(subject.trim() && message.trim() && recipients.length > 0) && sending === null;

  function addPerson(person: Recipient) {
    const email = person.email.trim().toLowerCase();
    if (!email || selectedPeople.some((p) => p.email.trim().toLowerCase() === email)) return;
    setSelectedPeople((prev) => [...prev, person]);
    setSearch("");
  }

  function removePerson(email: string) {
    setSelectedPeople((prev) => prev.filter((p) => p.email !== email));
  }

  async function handleSend(list: Recipient[], mode: "bulk" | "test") {
    if (mode === "bulk" && !canSend) return;
    setSending(mode);
    try {
      const res = await fetch("/api/admin/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-auth": getAuthHeader(),
        },
        body: JSON.stringify({
          subject,
          message,
          audience: mode === "test" ? "individual" : audience,
          ...((mode === "test" || audience === "individual") && {
            recipients: list,
          }),
        }),
      });
      const data = await res.json();
      if (data.success) {
        const count = data.sent as number;
        setToast({
          message:
            mode === "test"
              ? `Test email sent to ${ADMIN_EMAIL}`
              : `${count} email${count === 1 ? "" : "s"} sent successfully`,
          type: "success",
        });
        if (mode === "bulk") {
          setSubject("");
          setMessage("");
        }
      } else {
        let errorMessage: string;
        if (data.failed && data.error) {
          errorMessage = `Sent ${data.sent}, failed ${data.failed} — ${data.error}`;
        } else if (data.error) {
          errorMessage = data.error;
        } else if (data.failed) {
          errorMessage = `Partially sent: ${data.sent} delivered, ${data.failed} failed`;
        } else {
          errorMessage = "Failed to send email";
        }
        setToast({ message: errorMessage, type: "error" });
      }
    } catch {
      setToast({ message: "Failed to send email", type: "error" });
    } finally {
      setSending(null);
    }
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed right-4 top-4 z-50 rounded-lg px-4 py-3 text-sm font-semibold shadow-lg ${
            toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div>
        <h1 className="font-display text-3xl font-extrabold">Send Email</h1>
        <p className="mt-1 text-muted-foreground">
          Compose and send reminders to delegates, speakers and applicants.
        </p>
        {svcStatus && (
          <p
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              svcStatus.configured
                ? "border-green-600/30 bg-green-600/10 text-green-700 dark:text-green-400"
                : "border-red-600/40 bg-red-600/10 text-red-700 dark:text-red-400"
            }`}
            title={`Sending as: ${svcStatus.from}`}
          >
            {svcStatus.configured
              ? `Email service ready — sending as ${svcStatus.from.replace(/^.*</, "<")}`
              : "Email service not configured — RESEND_API_KEY is missing on the server (Vercel → Settings → Environment Variables)"}
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Compose */}
        <div className="space-y-5 rounded-lg border border-border bg-card p-6 lg:col-span-7">
          <div>
            <label htmlFor="audience" className="block font-display text-sm font-semibold">
              Recipients
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <select
                id="audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value as Audience)}
                className="min-w-[12rem] flex-1 rounded-md border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {AUDIENCES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                <Users className="size-3.5" />
                {recipients.length}
              </span>
              <button
                type="button"
                onClick={() => void fetchData()}
                disabled={refreshing || sending !== null}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-input px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} />
                {refreshing ? "Refreshing…" : "Refresh"}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {lastRefreshed
                ? `Loaded from the database at ${new Date(lastRefreshed).toLocaleTimeString()} · `
                : "Loading recipients… · "}
              {skippedCount > 0
                ? `${skippedCount} invalid or duplicate address${skippedCount === 1 ? "" : "es"} skipped. `
                : "All addresses are deliverable. "}
              Sends always resolve the latest database list.
            </p>

            {audience === "individual" && (
              <div className="mt-3 space-y-3">
                {selectedPeople.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedPeople.map((p) => (
                      <span
                        key={p.email}
                        className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary"
                      >
                        {p.fullName}
                        <button
                          type="button"
                          aria-label={`Remove ${p.fullName}`}
                          onClick={() => removePerson(p.email)}
                          className="rounded-full p-0.5 hover:bg-primary/20"
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name, email or registration ID — or type any email address"
                    className="w-full rounded-md border border-input bg-background py-3 pl-9 pr-4 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                {search.trim() && (
                  <div className="max-h-56 divide-y divide-border overflow-y-auto rounded-md border border-border">
                    {searchResults.length === 0 && (
                      <div className="px-4 py-3 text-sm text-muted-foreground">
                        No matches found.
                      </div>
                    )}
                    {searchResults.map((p) => (
                      <button
                        type="button"
                        key={p.email}
                        onClick={() => addPerson(p)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-secondary"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{p.fullName}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {p.email}
                          </span>
                        </span>
                        {p.registrationId && (
                          <span className="shrink-0 font-mono text-[10px] tracking-wider text-muted-foreground">
                            {p.registrationId}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                {!search.trim() && selectedPeople.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Search above and click a person to add them. You can pick one person or several.
                  </p>
                )}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="subject" className="block font-display text-sm font-semibold">
              Subject
            </label>
            <input
              id="subject"
              type="text"
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Thank you for joining us at The Care Conference 2026"
              className="mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label htmlFor="message" className="block font-display text-sm font-semibold">
              Message
            </label>
            <textarea
              id="message"
              rows={10}
              maxLength={10000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                "Hi {{firstName}},\n\nThank you for joining us at The Care Conference 2026 on 19 November at IALA Hub, Lagos. We hope you learned something new and made meaningful connections.\n\nWe look forward to seeing you again."
              }
              className="mt-2 w-full resize-y rounded-md border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Personalise with {"{{firstName}}"}, {"{{fullName}}"} or {"{{registrationId}}"}. Leave
              a blank line between paragraphs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
            <button
              type="button"
              disabled={!canSend}
              onClick={() => handleSend(recipients, "bulk")}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SendHorizontal className="size-3.5" />
              {sending === "bulk"
                ? "Sending…"
                : `Send to ${recipients.length} recipient${recipients.length === 1 ? "" : "s"}`}
            </button>
            <button
              type="button"
              disabled={sending !== null || !subject.trim() || !message.trim()}
              onClick={() => handleSend([{ email: ADMIN_EMAIL, fullName: "Admin" }], "test")}
              className="inline-flex items-center gap-2 rounded-md border border-input px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FlaskConical className="size-3.5" />
              {sending === "test" ? "Sending…" : "Send test to me"}
            </button>
          </div>
        </div>

        {/* Recipients + Preview */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-base font-bold">Recipients</h2>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {recipients.length} total
              </span>
            </div>
            <div className="max-h-64 divide-y divide-border overflow-y-auto">
              {recipients.length === 0 && (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No recipients in this audience yet.
                </div>
              )}
              {recipients.map((r) => (
                <div key={r.email} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{r.fullName}</p>
                    <p className="truncate text-xs text-muted-foreground">{r.email}</p>
                  </div>
                  {r.registrationId && (
                    <span className="shrink-0 font-mono text-[10px] tracking-wider text-muted-foreground">
                      {r.registrationId}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-display text-base font-bold">Preview</h2>
            </div>
            <div className="p-4">
              <iframe
                title="Email preview"
                srcDoc={previewHtml}
                className="h-96 w-full rounded-md border border-border bg-white"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
