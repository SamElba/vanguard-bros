// Shared rules for the quote feature. Both the form (browser) and the
// server action (server) import these, so the two can never disagree.

export const CONTACT_METHODS = ["phone", "text", "email"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number]; // "phone" | "text" | "email"

export const PHOTO_BUCKET = "quote-photos";
export const MAX_PHOTOS = 5;
export const MAX_PHOTO_MB = 10;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic"];

// Returns the photo's type, or null if it's not allowed.
export function photoType(file: File): string | null {
  if (PHOTO_TYPES.includes(file.type)) return file.type;
  if (file.name.toLowerCase().endsWith(".heic")) return "image/heic";
  return null;
}

// Phone number validation: only digits and common separators, and 10 or 11 digits (if starting with "1").
export function isValidPhone(phone: string): boolean {
    if (!/^[\d\s()+.-]+$/.test(phone)) return false; // only digits and common separators
        const digits = phone.replace(/\D/g, ""); // remove everything that isn't a digit
    if (phone.trim().startsWith("+")) return digits.length >= 8 && digits.length <= 15;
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
};

// What the server sends back: either success, or an error message to show.
export type SubmitResult = { ok: true } | { ok: false; error: string };
