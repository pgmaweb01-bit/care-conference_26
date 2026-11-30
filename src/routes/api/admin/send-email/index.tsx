import { createFileRoute } from "@tanstack/react-router";
import { isAuthenticatedRequest } from "@/lib/auth";
import { getPitchApplications, getRegistrations } from "@/lib/db";
import { getEmailServiceStatus, sendBulkEmail, type EmailRecipient } from "@/lib/email";
import {
  AUDIENCE_VALUES,
  normalizeRecipient,
  selectRecipients,
  type Audience,
} from "@/lib/recipients";

const MAX_RECIPIENTS = 1000;

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export const Route = createFileRoute("/api/admin/send-email/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!isAuthenticatedRequest(request)) {
          return json({ error: "Unauthorized" }, 401);
        }
        return json(getEmailServiceStatus(), 200);
      },
      POST: async ({ request }) => {
        try {
          if (!isAuthenticatedRequest(request)) {
            return json({ error: "Unauthorized" }, 401);
          }

          const body = await request.json();
          const subject = typeof body.subject === "string" ? body.subject.trim() : "";
          const message = typeof body.message === "string" ? body.message.trim() : "";
          const rawRecipients = Array.isArray(body.recipients) ? body.recipients : [];
          const preview = body.preview === true;
          const audienceValue = typeof body.audience === "string" ? body.audience : "";
          const audience = AUDIENCE_VALUES.includes(audienceValue as Audience)
            ? (audienceValue as Audience)
            : undefined;
          const useFreshAudience = Boolean(audience && audience !== "individual");

          if (!subject) {
            return json({ error: "Subject is required" }, 400);
          }
          if (subject.length > 200) {
            return json({ error: "Subject must be 200 characters or fewer" }, 400);
          }
          if (!message) {
            return json({ error: "Message is required" }, 400);
          }
          if (message.length > 10000) {
            return json({ error: "Message must be 10,000 characters or fewer" }, 400);
          }
          if (!useFreshAudience) {
            if (rawRecipients.length === 0) {
              return json({ error: "At least one recipient is required" }, 400);
            }
            if (rawRecipients.length > MAX_RECIPIENTS) {
              return json({ error: `Too many recipients (max ${MAX_RECIPIENTS})` }, 400);
            }
          }

          // Bulk audiences are resolved from the database at send time, so a
          // long-open admin page cannot send to a stale recipient snapshot.
          let recipients: EmailRecipient[];
          let skipped: number;
          if (useFreshAudience) {
            const [registrations, pitchApplications] = await Promise.all([
              getRegistrations(),
              getPitchApplications(),
            ]);
            const selection = selectRecipients({
              audience: audience as Audience,
              registrations,
              pitchApplications,
              selectedPeople: [],
            });
            recipients = selection.recipients;
            skipped = selection.skipped;
          } else {
            const normalized = rawRecipients.flatMap((item: unknown) => {
              const recipient = normalizeRecipient(item);
              return recipient ? [recipient] : [];
            });
            const selection = selectRecipients({
              audience: "individual",
              registrations: [],
              pitchApplications: [],
              selectedPeople: normalized,
            });
            recipients = selection.recipients;
            skipped = rawRecipients.length - normalized.length + selection.skipped;
          }

          if (recipients.length === 0) {
            return json({ error: "No deliverable recipients found" }, 400);
          }
          if (recipients.length > MAX_RECIPIENTS) {
            return json({ error: `Too many recipients (max ${MAX_RECIPIENTS})` }, 400);
          }

          if (preview) {
            return json(
              {
                success: true,
                preview: true,
                recipients: recipients.length,
                skipped,
                sample: recipients.slice(0, 3),
              },
              200,
            );
          }

          const result = await sendBulkEmail({ recipients, subject, message });
          return json({ ...result, skipped }, result.success ? 200 : 502);
        } catch (error) {
          console.error("Send email error:", error);
          return json({ error: "Failed to send email" }, 500);
        }
      },
    },
  },
});
