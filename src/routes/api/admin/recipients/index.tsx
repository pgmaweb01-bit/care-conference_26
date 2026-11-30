import { createFileRoute } from "@tanstack/react-router";
import { isAuthenticatedRequest } from "@/lib/auth";
import { getPitchApplications, getRegistrations } from "@/lib/db";

function json(data: unknown, status: number, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
  });
}

export const Route = createFileRoute("/api/admin/recipients/")({
  server: {
    handlers: {
      // Always reads the database. The admin composer uses this instead of the
      // public cached registration endpoints so a long-open page cannot send
      // to a stale recipient snapshot.
      GET: async ({ request }) => {
        if (!isAuthenticatedRequest(request)) {
          return json({ error: "Unauthorized" }, 401);
        }
        try {
          const [registrations, pitchApplications] = await Promise.all([
            getRegistrations(),
            getPitchApplications(),
          ]);
          return json(
            {
              registrations: registrations.map((r) => ({
                registration_id: r.registration_id,
                full_name: r.full_name,
                email: r.email,
                type: r.type,
                status: r.status,
              })),
              pitchApplications: pitchApplications.map((p) => ({
                application_id: p.application_id,
                full_name: p.full_name,
                email: p.email,
              })),
              generatedAt: new Date().toISOString(),
            },
            200,
          );
        } catch (error) {
          console.error("Fetch admin recipients error:", error);
          return json({ error: "Failed to fetch recipients" }, 500);
        }
      },
    },
  },
});
