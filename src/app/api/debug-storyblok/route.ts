// Temporary diagnostic endpoint: replicate the app's exact SDK call and
// capture the actual request URL/response. Remove after debugging.
import { NextResponse } from "next/server";
import { getStoryblokApi } from "@/lib/storyblok";

export async function GET() {
  const captured: { url: string; status?: number; body?: string }[] = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (input: any, init?: any) => {
    const url = typeof input === "string" ? input : input?.url;
    const res = await origFetch(input, init);
    if (url?.includes("storyblok")) {
      captured.push({
        url: String(url).slice(0, 300),
        status: res.status,
        body: (res.clone ? await res.clone().text() : "").slice(0, 120),
      });
    }
    return res;
  };

  let sdkError: unknown = null;
  let storyId: number | null = null;
  try {
    const r = await getStoryblokApi().get("cdn/stories/home", {
      version: "published",
    });
    storyId = r.data?.story?.id ?? null;
  } catch (e) {
    sdkError = e instanceof Error ? e.message : e;
  } finally {
    globalThis.fetch = origFetch;
  }

  return NextResponse.json({
    storyId,
    sdkError:
      sdkError instanceof Object
        ? JSON.stringify(sdkError, null, 1).slice(0, 400)
        : sdkError,
    requests: captured,
  });
}
