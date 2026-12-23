import Link from "next/link";
import ServiceCard from "@/components/ServiceCard";
import { services, site } from "@/lib/site";
import FeaturedWork from "@/components/FeaturedWork";

export default function Home() {
  return (
    <>
      {/* Hero: the first thing visitors see */}
      <section className="bg-green-50">
        <div className="mx-auto max-w-5xl px-6 py-20 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            {site.tagline}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
            {site.description}
          </p>
          <Link
            href="/quote"
            className="mt-8 inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark"
          >
            Get a free quote
          </Link>
        </div>
      </section>

      {/* Services: one card per item in the services list */}
      <section id="services" className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-center text-3xl font-bold">What we do</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {services.map((service) => (
            <ServiceCard key={service.title} {...service} />
          ))}
        </div>
      </section>
      
      <FeaturedWork />

      {/* Contact: becomes the quote form in step 2 */}
      <section id="contact" className="bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-16 text-center">
          <h2 className="text-3xl font-bold">Get your free quote</h2>
          <p className="mt-4 text-gray-600">
            Call or email us and we&apos;ll get back to you within a day.
          </p>
          <div className="mt-6 flex flex-col items-center gap-2 text-lg font-semibold">
            <a href={`tel:${site.phone}`} className="text-brand hover:underline">
              {site.phone}
            </a>
            <a href={`mailto:${site.email}`} className="text-brand hover:underline">
              {site.email}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
