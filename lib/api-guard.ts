type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 10_000;

/** The caller's IP as Vercel reports it. Not a secret, only a rate-limit key. */
export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Fixed-window limiter kept in memory. Each server instance counts on its own,
 * so this stops a burst from one client, not a distributed flood.
 * Returns the seconds to wait when the limit is hit, otherwise 0.
 */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [name, entry] of buckets) {
        if (entry.resetAt <= now) buckets.delete(name);
      }
      if (buckets.size >= MAX_BUCKETS) buckets.clear();
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return 0;
  }
  bucket.count += 1;
  if (bucket.count <= limit) return 0;
  return Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
}

export function tooManyRequests(retryAfterSeconds: number, message: string) {
  return Response.json(
    { error: message },
    {
      status: 429,
      headers: { "retry-after": String(retryAfterSeconds), "cache-control": "no-store" },
    },
  );
}

/**
 * Logs the real error on the server and sends the browser only a fixed message,
 * so database and storage details never leave the server.
 */
export function serverError(error: unknown, fallback: string, context: string) {
  // AuthServiceUnavailableError carries our own user-facing text.
  if (error instanceof Error && error.name === "AuthServiceUnavailableError") {
    return Response.json(
      { error: error.message },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
  console.error(`[${context}]`, error);
  return Response.json({ error: fallback }, { status: 500, headers: { "cache-control": "no-store" } });
}

export function resetRateLimits() {
  buckets.clear();
}
