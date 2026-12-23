import Reveal from "@/components/Reveal";
import Stars from "@/components/Stars";
import { getApprovedReviews } from "@/lib/reviews-data";

// Homepage reviews. Shows nothing at all until you approve your first review,
// so there's never an empty "Reviews" section.
export default async function Reviews() {
  const reviews = await getApprovedReviews();
  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-20">
      <Reveal>
        <p className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-brand">Reviews</p>
        <h2 className="mt-2 text-center text-3xl font-bold sm:text-4xl">What our customers say</h2>
      </Reveal>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r, i) => (
          <Reveal key={r.id} delay={i * 100} className="h-full">
            <figure className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <Stars rating={r.rating} className="text-lg" />
              {r.body && <blockquote className="mt-3 flex-1 text-gray-700">&ldquo;{r.body}&rdquo;</blockquote>}
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold">{r.name}</span>
                <span className="text-gray-500"> · {r.service}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
