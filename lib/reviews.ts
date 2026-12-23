// Shared bits for reviews.

export type Review = {
  id: string;
  created_at: string;
  token: string;
  quote_id: string | null;
  service: string;
  name: string;
  rating: number | null;
  body: string | null;
  submitted_at: string | null;
  approved: boolean;
};

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// "Sarah Mitchell" -> "Sarah M." : friendly, but not the customer's full name on the internet.
export function publicName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return parts[0] ?? "Customer";
  return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}
