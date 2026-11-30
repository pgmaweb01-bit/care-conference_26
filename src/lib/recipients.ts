export const AUDIENCE_VALUES = [
  "all",
  "attendees",
  "speakers",
  "confirmed",
  "pitch",
  "individual",
] as const;

export type Audience = (typeof AUDIENCE_VALUES)[number];

export interface RegistrationLite {
  registration_id: string;
  full_name: string;
  email: string;
  type: string;
  status: string;
}

export interface PitchApplicationLite {
  application_id: string;
  full_name: string;
  email: string;
}

export interface Recipient {
  email: string;
  fullName: string;
  registrationId?: string;
}

// RFC 5322 dot-atom local part + layered domain. Blocks entries such as
// "name@utopian/consulting.com" and the desk-import .invalid placeholders.
const EMAIL_LOCAL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
const EMAIL_DOMAIN_RE = /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

export function isDeliverableEmail(email: string): boolean {
  const value = email.trim().toLowerCase();
  if (!value || value.endsWith(".invalid")) return false;
  const at = value.lastIndexOf("@");
  return (
    at > 0 && EMAIL_LOCAL_RE.test(value.slice(0, at)) && EMAIL_DOMAIN_RE.test(value.slice(at + 1))
  );
}

export function dedupeRecipients(list: Recipient[]): Recipient[] {
  const seen = new Set<string>();
  const recipients: Recipient[] = [];
  for (const item of list) {
    const email = String(item.email ?? "")
      .trim()
      .toLowerCase();
    const fullName = String(item.fullName ?? "").trim();
    if (!fullName || !isDeliverableEmail(email) || seen.has(email)) continue;
    seen.add(email);
    recipients.push({ ...item, email, fullName });
  }
  return recipients;
}

export function normalizeRecipient(value: unknown): Recipient | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const email = typeof item["email"] === "string" ? item["email"].trim().toLowerCase() : "";
  const fullName = typeof item["fullName"] === "string" ? item["fullName"].trim() : "";
  if (!email || !fullName) return null;
  const registrationId =
    typeof item["registrationId"] === "string" ? item["registrationId"].trim() : "";
  return registrationId ? { email, fullName, registrationId } : { email, fullName };
}

export function selectRecipients(params: {
  audience: Audience;
  registrations: RegistrationLite[];
  pitchApplications: PitchApplicationLite[];
  selectedPeople: Recipient[];
}): { recipients: Recipient[]; skipped: number } {
  const { audience, registrations, pitchApplications, selectedPeople } = params;
  let list: Recipient[];

  if (audience === "individual") {
    list = selectedPeople;
  } else if (audience === "pitch") {
    list = pitchApplications.map((p) => ({
      email: p.email,
      fullName: p.full_name?.trim() || p.email,
      registrationId: p.application_id,
    }));
  } else {
    list = registrations
      .filter((r) => {
        if (audience === "attendees") return r.type === "attendee";
        if (audience === "speakers") return r.type === "speaker";
        if (audience === "confirmed") return r.status === "Confirmed";
        return true;
      })
      .map((r) => ({
        email: r.email,
        fullName: r.full_name?.trim() || r.email,
        registrationId: r.registration_id,
      }));
  }

  const recipients = dedupeRecipients(list);
  return { recipients, skipped: list.length - recipients.length };
}
