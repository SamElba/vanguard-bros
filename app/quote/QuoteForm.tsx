"use client";
// "use client" means this component runs in the visitor's browser,
// because it needs to react to typing, clicks and file uploads.
 
import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { services, site } from "@/lib/site";
import { submitQuote } from "./actions";
import PhotoPicker from "./PhotoPicker";
import { CONTACT_METHODS, PHOTO_BUCKET, isValidPhone, photoType, type ContactMethod } from "./quote";
 
const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none";
const labelClass = "block text-sm font-medium text-gray-700";
 
const contactLabels: Record<ContactMethod, string> = {
  phone: "Phone call",
  text: "Text message",
  email: "Email",
};
 
export default function QuoteForm() {
  // useState = a value React remembers. Changing it redraws the component.
  const [contactMethod, setContactMethod] = useState<ContactMethod>("phone");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  // Remember when the form first appeared on screen, for the spam check.
  // useRef keeps a value between redraws without causing one.
  // useEffect runs after the form shows up in the browser, which is the moment we want.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
 
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser's default "reload the page" behaviour
    const form = new FormData(event.currentTarget);
 
    // Check the phone number before uploading anything.
    const phone = String(form.get("phone") ?? "").trim();
    if (phone && !isValidPhone(phone)) {
      return setError("Please enter a valid 10-digit phone number, like 416-555-0123.");
    }
 
    setSending(true);
    setError("");
 
    // 1. Upload photos straight from the browser to Supabase Storage.
    //    Each gets a random name so two people's "lawn.jpg" never collide.
    //    (PhotoPicker already checked each photo's type and size when it was added.)
    const photoPaths: string[] = [];
    for (const file of photos) {
      const type = photoType(file)!;
      const path = `${crypto.randomUUID()}.${type.split("/")[1]}`;
      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(path, file, { contentType: type });
      if (uploadError) {
        console.error("Photo upload failed:", uploadError); // see it in the browser console (F12)
        setSending(false);
        return setError(`We couldn't upload "${file.name}": ${uploadError.message}`);
      }
      photoPaths.push(path);
    }
 
    // 2. Send the rest of the form to the server action, which checks it and saves it.
    const result = await submitQuote({
      name: String(form.get("name") ?? ""),
      contactMethod,
      phone,
      email: String(form.get("email") ?? ""),
      address: String(form.get("address") ?? ""),
      service: String(form.get("service") ?? ""),
      description: String(form.get("description") ?? ""),
      photoPaths,
      website: String(form.get("website") ?? ""),
      startedAt: startedAt.current,
    });
 
    setSending(false);
    if (result.ok) setDone(true);
    else setError(result.error);
  }
 
  if (done) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-8 text-center">
        <h2 className="text-2xl font-bold text-brand">Thanks, we got your request!</h2>
        <p className="mt-2 text-gray-600">
          We&apos;ll reach out within one business day. Need us sooner? Call {site.phone}.
        </p>
      </div>
    );
  }
 
  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot: hidden from people (and screen readers), visible to simple bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
 
      <div>
        <label htmlFor="name" className={labelClass}>Your name</label>
        <input id="name" name="name" required maxLength={100} className={inputClass} />
      </div>
 
      <fieldset>
        <legend className={labelClass}>How should we contact you?</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {CONTACT_METHODS.map((method) => (
            <label key={method} className="flex items-center gap-2">
              <input
                type="radio"
                name="contactMethod"
                value={method}
                checked={contactMethod === method}
                onChange={() => setContactMethod(method)}
              />
              {contactLabels[method]}
            </label>
          ))}
        </div>
      </fieldset>
 
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone {contactMethod === "email" && "(optional)"}
          </label>
          <input
            id="phone" name="phone" type="tel" maxLength={30}
            required={contactMethod !== "email"} className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email {contactMethod !== "email" && "(optional)"}
          </label>
          <input
            id="email" name="email" type="email"
            required={contactMethod === "email"} className={inputClass}
          />
        </div>
      </div>
 
      <div>
        <label htmlFor="address" className={labelClass}>Property address</label>
        <input id="address" name="address" required maxLength={300} className={inputClass} />
      </div>
 
      <div>
        <label htmlFor="service" className={labelClass}>Service</label>
        <select id="service" name="service" required defaultValue="" className={inputClass}>
          <option value="" disabled>Choose a service</option>
          {services.map((s) => (
            <option key={s.title} value={s.title}>{s.title}</option>
          ))}
          <option value="Other">Other</option>
        </select>
      </div>
 
      <div>
        <label htmlFor="description" className={labelClass}>Tell us about the job (optional)</label>
        <textarea
          id="description" name="description" rows={4} maxLength={2000}
          placeholder="Yard size, how often, anything we should know..."
          className={inputClass}
        />
      </div>
 
      <PhotoPicker photos={photos} onChange={setPhotos} onError={setError} />
 
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
 
      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {sending ? "Sending..." : "Request my free quote"}
      </button>
    </form>
  );
}
 