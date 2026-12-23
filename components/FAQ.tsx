import Reveal from "@/components/Reveal";
import { faqs } from "@/lib/faq";

// <details> is a built-in HTML element that opens and closes on click,
// so this needs no JavaScript at all.
export default function FAQ() {
  return (
    <section id="faq" className="scroll-mt-20 mx-auto max-w-3xl px-6 py-20">
      <Reveal>
        <p className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-brand">Questions</p>
        <h2 className="mt-2 text-center text-3xl font-bold sm:text-4xl">Frequently asked</h2>
      </Reveal>
      <div className="mt-10 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white shadow-sm">
        {faqs.map((item) => (
          <details key={item.q} className="group px-6 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {item.q}
              {/* The + turns into × when open (group-open: = "when the details is open"). */}
              <span className="text-2xl leading-none text-brand transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-gray-600">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
