import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { countInstall } from "@/lib/installs";

// The shadcn CLI runs no browser code, and the CDN caches registry files, so installs are counted here:
// this runs before the cache, and the count is sent after the file is on its way.
export function proxy(request: NextRequest, event: NextFetchEvent) {
  event.waitUntil(countInstall(request));
  return NextResponse.next();
}

export const config = { matcher: "/r/:path*" };
