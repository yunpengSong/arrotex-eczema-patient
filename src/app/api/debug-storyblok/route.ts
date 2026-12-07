// Temporary diagnostic endpoint: report what the server runtime sees for the
// Storyblok token and probe the CDN API directly. Remove after debugging.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const raw = process.env.NEXT_PUBLIC_STORYBLOK_DELIVERY_API_TOKEN ?? "";
  const token = raw.trim();
  const probe = await fetch(
    `https://api.storyblok.com/v2/cdn/stories/home?token=${encodeURIComponent(token)}&version=published`,
    { cache: "no-store" },
  ).then(async (r) => ({ status: r.status, body: (await r.text()).slice(0, 200) }))
    .catch((e) => ({ error: String(e) }));

  return NextResponse.json({
    rawLength: raw.length,
    trimmedLength: token.length,
    first3: token.slice(0, 3),
    last3: token.slice(-3),
    charCodesTail: [...raw.slice(-4)].map((c) => c.charCodeAt(0)),
    probe,
  });
}
