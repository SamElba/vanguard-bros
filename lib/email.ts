import { Resend } from "resend";

// Sends emails through Resend. This file only ever runs on the server,
// because it uses RESEND_API_KEY, a SECRET (no NEXT_PUBLIC_ prefix).

type NewQuoteAlert = {
  id: string;
  name: string;
  service: string;
  address: string;
  contactMethod: string;
  phone: string | null;
  email: string | null;
  description: string | null;
  photoCount: number;
};

export async function sendNewQuoteAlert(quote: NewQuoteAlert) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) {
    console.warn("Email alert skipped: RESEND_API_KEY or NOTIFY_EMAIL isn't set.");
    return;
  }

  const siteUrl = process.env.SITE_URL ?? "https://vanguard-bros.vercel.app";
  const resend = new Resend(apiKey);

  // Plain text on purpose: simple, and nothing the customer typed can be turned into HTML.
  const lines = [
    `New quote request from ${quote.name}`,
    "",
    `Service:   ${quote.service}`,
    `Address:   ${quote.address}`,
    `Contact:   ${quote.contactMethod}`,
    quote.phone ? `Phone:     ${quote.phone}` : null,
    quote.email ? `Email:     ${quote.email}` : null,
    `Photos:    ${quote.photoCount}`,
    "",
    quote.description ? `About the job:\n${quote.description}\n` : null,
    `Open it: ${siteUrl}/admin/requests/${quote.id}`,
  ];

  const { error } = await resend.emails.send({
    // Until you verify your own domain in Resend, you must send from this test address,
    // and you can only send to the email you signed up to Resend with.
    from: process.env.EMAIL_FROM ?? "Vanguard Bros <onboarding@resend.dev>",
    to,
    subject: `New quote request: ${quote.service} for ${quote.name}`,
    text: lines.filter((line) => line !== null).join("\n"),
    // "Reply" in your email app goes straight to the customer, if they gave an email.
    replyTo: quote.email ?? undefined,
  });

  if (error) console.error("Email alert failed:", error);
}

// Lets you know a customer left a review, so you can approve it.
export async function sendNewReviewAlert(review: { name: string; rating: number; body: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return;

  const siteUrl = process.env.SITE_URL ?? "https://vanguard-bros.vercel.app";
  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.EMAIL_FROM ?? "Vanguard Bros <onboarding@resend.dev>",
    to,
    subject: `New ${review.rating}-star review from ${review.name}`,
    text: [
      `${review.name} left a ${review.rating}-star review:`,
      "",
      review.body || "(no comment)",
      "",
      `Approve it so it shows on the site: ${siteUrl}/admin/reviews`,
    ].join("\n"),
  });
  if (error) console.error("Review email failed:", error);
}
