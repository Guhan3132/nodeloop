import registry from "../../public/r/registry.json";

const names = new Set(registry.items.map((item) => item.name));

/** One `shadcn add` downloads the same file about three times, so repeats inside this window are one install. */
const REPEAT_MS = 60_000;
const MAX_RECENT = 5_000;
const recent = new Map<string, number>();

/** Umami drops User-Agents that look like bots, including "shadcn" and "node", so the counter sends its own. */
const USER_AGENT = "Mozilla/5.0 (Nodeloop install counter)";

/**
 * The item a request installs, or null when it is not an install: a browser or crawler, the registry index,
 * a name we do not ship, or our own weekly install test (`?source=ci`).
 */
export function installedItem(request: Request): string | null {
  if (request.method !== "GET" || !/^shadcn\b/i.test(request.headers.get("user-agent") ?? "")) return null;
  const { pathname, searchParams } = new URL(request.url);
  if (searchParams.get("source") === "ci") return null;
  const name = pathname.match(/^\/r\/(?:v\d+\.\d+\.\d+\/)?([a-z0-9-]+)\.json$/)?.[1];
  return name && names.has(name) ? name : null;
}

/** Best effort: the list lives in this server instance's memory only. The address is never stored or sent. */
export function isRepeat(request: Request, now = Date.now()): boolean {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const key = `${address} ${new URL(request.url).pathname}`;
  for (const [k, at] of recent) if (now - at >= REPEAT_MS) recent.delete(k);
  if (recent.has(key)) return true;
  if (recent.size < MAX_RECENT) recent.set(key, now);
  return false;
}

/**
 * Counts one install in Umami. Sends the item name and registry path, and nothing about the person.
 * Off unless this is the production site and UMAMI_WEBSITE_ID is set. Never throws, so it can't break an install.
 */
export async function countInstall(request: Request): Promise<void> {
  try {
    const website = process.env.UMAMI_WEBSITE_ID;
    if (!website || process.env.VERCEL_ENV !== "production") return;
    const name = installedItem(request);
    if (!name || isRepeat(request)) return;
    const { hostname, pathname } = new URL(request.url);
    const res = await fetch(process.env.UMAMI_SEND_URL ?? "https://gateway.umami.is/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": USER_AGENT },
      body: JSON.stringify({ type: "event", payload: { website, hostname, url: pathname, name: `install: ${name}` } }),
      signal: AbortSignal.timeout(3000),
    });
    // Umami answers 200 with {"beep":"boop"} when it drops an event as a bot.
    const answer = await res.text();
    if (!res.ok || answer.includes('"beep"')) console.warn(`install counter: Umami did not count it (${res.status}) ${answer.slice(0, 200)}`);
  } catch (error) {
    console.warn("install counter: not sent", error);
  }
}
