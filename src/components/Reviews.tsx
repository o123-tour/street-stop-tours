import { useQuery } from "@tanstack/react-query";
import { GETYOURGUIDE_REVIEW_URL } from "@/lib/content";
import { GOOGLE_SCRIPT_URL } from "@/lib/google-script";

type ReviewItem = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  created_at: string;
};

async function fetchReviewsFromSheet(slug: string): Promise<ReviewItem[]> {
  if (!GOOGLE_SCRIPT_URL) return [];
  try {
    const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=listReviews&slug=${encodeURIComponent(slug)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { reviews?: ReviewItem[] };
    return Array.isArray(data.reviews) ? data.reviews : [];
  } catch {
    return [];
  }
}

export function Reviews({ slug }: { slug: string }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", slug],
    queryFn: () => fetchReviewsFromSheet(slug),
  });

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div>
      <h2 className="mt-12 text-2xl font-semibold">Reviews</h2>
      {reviews.length > 0 && (
        <p className="mt-2 text-muted-foreground">
          <span className="text-primary">{"★".repeat(Math.round(avg))}</span> {avg.toFixed(1)} from {reviews.length} review{reviews.length > 1 ? "s" : ""}
        </p>
      )}
      <div className="mt-5 space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="rounded border border-border bg-card p-5">
            <p className="text-primary">
              {"★".repeat(r.rating)}
              <span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span>
            </p>
            <p className="mt-2">{r.comment}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {r.name} · {new Date(r.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded border border-border p-5">
        <p className="text-sm text-muted-foreground">
          Been on the tour? We'd love to hear what you thought — please{" "}
          <a
            href={GETYOURGUIDE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
          >
            write a review on GetYourGuide
          </a>
          .
        </p>
      </div>
    </div>
  );
}
