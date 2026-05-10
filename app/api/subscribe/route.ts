import { subscribeToButtondown } from "@/lib/subscribe";

export async function POST(request: Request) {
  const body = await request.json() as {
    email?: unknown;
    source?: unknown;
    website?: unknown;
  };

  const { email, source, website } = body;

  // Honeypot — bots fill "website"; humans leave it empty
  if (website) return Response.json({ ok: true });

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? ""));
  if (!isValid) {
    return Response.json(
      { error: "That address doesn't resolve." },
      { status: 400 }
    );
  }

  try {
    await subscribeToButtondown(String(email), String(source ?? "site"));
    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { error: "Something failed. Try again." },
      { status: 500 }
    );
  }
}
