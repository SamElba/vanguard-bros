// Shared rules for the quote feature. Both the form (browser) and the
// server action (server) import these, so the two can never disagree.
 
export const CONTACT_METHODS = ["phone", "text", "email"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number]; // "phone" | "text" | "email"
 
export const PHOTO_BUCKET = "quote-photos";
export const MAX_PHOTOS = 5;
export const MAX_PHOTO_MB = 10;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];
 
// Returns the photo's type, or null if it's not allowed.
// Windows often reports iPhone HEIC photos with no type at all, so we also check the name.
export function photoType(file: File): string | null {
  if (PHOTO_TYPES.includes(file.type)) return file.type;
  if (file.name.toLowerCase().endsWith(".heic")) return "image/heic";
  return null;
}
 
// Accepts formats like 416-555-0123, (416) 555 0123 or +1 416 555 0123.
export function isValidPhone(phone: string): boolean {
  if (!/^[\d\s()+.-]+$/.test(phone)) return false; // only digits and common separators
  const digits = phone.replace(/\D/g, ""); // remove everything that isn't a digit
  return digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
}
 
// What the form sends to the server.
export type QuoteInput = {
  name: string;
  contactMethod: ContactMethod;
  phone: string;
  email: string;
  address: string;
  service: string;
  description: string;
  photoPaths: string[];
  // Spam protection (see actions.ts):
  website: string; // hidden "honeypot" field: real people never fill it in
  startedAt: number; // when the form appeared on screen (milliseconds)
};
 
// What the server sends back: either success, or an error message to show.
export type SubmitResult = { ok: true } | { ok: false; error: string };
 