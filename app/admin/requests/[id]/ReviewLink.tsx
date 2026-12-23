"use client";

import { useState } from "react";

// Shows the customer's review link with Copy and Text buttons.
export default function ReviewLink({ url, phone, firstName }: { url: string; phone: string | null; firstName: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const message = `Hi ${firstName}, thanks again for choosing us! If you have a minute, we'd love a quick review: ${url}`;

  return (
    <div className="mt-3 space-y-3">
      <input readOnly value={url} onFocus={(e) => e.target.select()}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700" />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={copy}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand">
          {copied ? "Copied!" : "Copy link"}
        </button>
        {/* Opens the review page in a new tab, so you can see what the customer sees. */}
        <a href={url} target="_blank" rel="noreferrer"
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold hover:border-brand">
          Open link
        </a>
        {phone && (
          // Opens the phone's messages app with the text already written. (Phones only: a PC has no messages app.)
          <a href={`sms:${phone}?body=${encodeURIComponent(message)}`}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            Text it to them
          </a>
        )}
      </div>
    </div>
  );
}
