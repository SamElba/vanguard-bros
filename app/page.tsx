import Image from "next/image";
import Link from "next/link";
import FAQ from "@/components/FAQ";
import FeaturedWork from "@/components/FeaturedWork";
import Icon from "@/components/icons";
import Reveal from "@/components/Reveal";
import Reviews from "@/components/Reviews";
import ServiceCard from "@/components/ServiceCard";
import { localBusinessJsonLd } from "@/lib/seo";
import { services, site } from "@/lib/site";

const steps = [
  { icon: "camera", title: "Send a few photos", text: "Tell us what you need and snap a couple of pictures. It takes 2 minutes." },
  { icon: "tag", title: "Get your free quote", text: "We look at your yard and send you a clear price, usually the same day." },
  { icon: "check", title: "We do the work", text: "We show up when we said we would and leave your yard looking sharp." },
] as const;

export default function Home() {
  return (
    <>
      {/* Facts about the business for Google (invisible to visitors). The replace()
          stops any "<" in the text from being read as the end of the script. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()).replace(/</g, "\\u003c") }}
      />

      {/* ---------- Hero: big photo, headline, two buttons ---------- */}
      <section className="relative isolate overflow-hidden">
        <Image
          src={site.heroImage}
          alt="A freshly cut lawn by Vanguard Bros"
          fill
          priority // load this first: it's the first thing people see
          sizes="100vw"
          className="-z-10 object-cover"
        />
        {/* A dark gradient over the photo so the white text is always readable. */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/50 to-black/20" />

        <div className="mx-auto max-w-6xl px-6 py-28 sm:py-36">
          <div className="max-w-2xl text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lime-300">
              Serving {site.serviceArea}
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">{site.tagline}</h1>
            <p className="mt-5 text-lg text-gray-200 sm:text-xl">{site.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/quote" className="rounded-lg bg-lime-400 px-6 py-3.5 font-semibold text-gray-900 shadow-lg transition hover:bg-lime-300">
                Get a free quote
              </Link>
              <a href={`tel:${site.phone}`} className="flex items-center gap-2 rounded-lg border border-white/60 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10">
                <Icon name="phone" className="h-5 w-5" /> {site.phone}
              </a>
            </div>
            <p className="mt-4 text-sm text-gray-300">Free, no-obligation quotes. Send photos and we&apos;ll reply fast.</p>
          </div>
        </div>
      </section>

      {/* ---------- Trust bar: short, TRUE promises (edit them in lib/site.ts) ---------- */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 sm:grid-cols-3">
          {site.highlights.map((h, i) => (
            <Reveal key={h.title} delay={i * 100}>
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-brand">
                  <Icon name={h.icon as "people"} />
                </div>
                <div>
                  <p className="font-semibold">{h.title}</p>
                  <p className="text-sm text-gray-600">{h.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section id="services" className="scroll-mt-20 bg-gray-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal>
            <p className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-brand">What we do</p>
            <h2 className="mt-2 text-center text-3xl font-bold sm:text-4xl">Services for every season</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {services.map((service, i) => (
              <Reveal key={service.title} delay={i * 100} className="h-full">
                <ServiceCard {...service} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal>
          <h2 className="text-center text-3xl font-bold sm:text-4xl">How it works</h2>
        </Reveal>
        <ol className="mt-12 grid gap-8 sm:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 150}>
              <li className="relative text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-lg">
                  <Icon name={step.icon} className="h-7 w-7" />
                </div>
                <p className="mt-2 text-sm font-bold text-lime-600">Step {i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-gray-600">{step.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------- Featured before/after projects from the gallery ---------- */}
      <div className="bg-gray-50">
        <FeaturedWork />
      </div>

      {/* ---------- Reviews (hidden until you approve one) ---------- */}
      <Reviews />

      {/* ---------- Meet the team ---------- */}
      <section id="about" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-20">
        <Reveal>
          <div className="grid items-center gap-10 sm:grid-cols-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-green-50">
              {site.about.teamPhoto ? (
                <Image src={site.about.teamPhoto} alt={`The ${site.name} team`} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-brand">
                  <Icon name="people" className="h-24 w-24 opacity-40" />
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">About us</p>
              <h2 className="mt-2 text-3xl font-bold">{site.about.title}</h2>
              <p className="mt-4 text-lg text-gray-600">{site.about.text}</p>
            </div>
          </div>
        </Reveal>

        {/* One card per team member (edit them in lib/site.ts → about.members). */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {site.about.members.map((m, i) => (
            <Reveal key={m.name} delay={i * 150}>
              <div className="flex items-center gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-green-50">
                  {m.photo ? (
                    <Image src={m.photo} alt={m.name} fill sizes="96px" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-3xl font-bold text-brand">
                      {m.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-lg font-semibold">{m.name}</p>
                  <p className="text-sm font-medium text-brand">{m.role}</p>
                  <p className="mt-1 text-sm text-gray-600">{m.bio}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- FAQ (edit the questions in lib/faq.ts) ---------- */}
      <div className="bg-gray-50">
        <FAQ />
      </div>

      {/* ---------- Final call to action ---------- */}
      <section className="bg-brand-dark">
        <div className="mx-auto max-w-6xl px-6 py-16 text-center text-white">
          <h2 className="text-3xl font-bold sm:text-4xl">Ready for a yard you&apos;re proud of?</h2>
          <p className="mt-3 text-lg text-green-100">Get your free quote today. It only takes a couple of minutes.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/quote" className="rounded-lg bg-lime-400 px-6 py-3.5 font-semibold text-gray-900 hover:bg-lime-300">
              Get a free quote
            </Link>
            <a href={`tel:${site.phone}`} className="rounded-lg border border-white/60 px-6 py-3.5 font-semibold hover:bg-white/10">
              Call {site.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
