// Shows a rating as 5 stars, e.g. 4 = ★★★★☆
export default function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <span className={`tracking-wider ${className}`} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rating ? "text-amber-400" : "text-gray-300"}>★</span>
      ))}
    </span>
  );
}
