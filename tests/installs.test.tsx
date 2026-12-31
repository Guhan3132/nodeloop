import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { countInstall, installedItem, isRepeat } from "@/lib/installs";

const get = (path: string, { ua = "shadcn", ip = "203.0.113.1", method = "GET" } = {}) =>
  new Request(`https://nodeloop.vercel.app${path}`, { method, headers: { "user-agent": ua, "x-forwarded-for": ip } });

describe("installedItem", () => {
  it("reads the item from latest and pinned URLs", () => {
    expect(installedItem(get("/r/approval-step.json"))).toBe("approval-step");
    expect(installedItem(get("/r/v0.9.0/approval-step.json"))).toBe("approval-step");
  });

  it("ignores everything that is not an install", () => {
    expect(installedItem(get("/r/registry.json"))).toBeNull();
    expect(installedItem(get("/r/checksums.txt"))).toBeNull();
    expect(installedItem(get("/r/not-a-pattern.json"))).toBeNull();
    expect(installedItem(get("/r/approval-step.json?source=ci"))).toBeNull();
    expect(installedItem(get("/r/approval-step.json", { ua: "Mozilla/5.0 Chrome/140" }))).toBeNull();
    expect(installedItem(get("/r/approval-step.json", { method: "HEAD" }))).toBeNull();
  });
});

it("treats the CLI's repeated downloads as one install, per person, file and minute", () => {
  const a = () => get("/r/approval-step.json", { ip: "203.0.113.50" });
  expect(isRepeat(a(), 0)).toBe(false);
  expect(isRepeat(a(), 1_000)).toBe(true);
  expect(isRepeat(get("/r/theme-violet.json", { ip: "203.0.113.50" }), 1_000)).toBe(false);
  expect(isRepeat(get("/r/approval-step.json", { ip: "203.0.113.51" }), 1_000)).toBe(false);
  expect(isRepeat(a(), 61_000)).toBe(false);
});

describe("countInstall", () => {
  const send = vi.fn();
  beforeEach(() => {
    send.mockReset().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", send);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("UMAMI_WEBSITE_ID", "site-1");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("sends one event with the item and path, and nothing about the person", async () => {
    const ip = "203.0.113.60";
    for (let i = 0; i < 3; i++) await countInstall(get("/r/approval-step.json", { ip }));
    expect(send).toHaveBeenCalledTimes(1);
    const body = send.mock.calls[0][1].body;
    expect(JSON.parse(body)).toEqual({
      type: "event",
      payload: { website: "site-1", hostname: "nodeloop.vercel.app", url: "/r/approval-step.json", name: "install: approval-step" },
    });
    expect(JSON.stringify(send.mock.calls[0])).not.toContain(ip);
  });

  it("is off on previews and without a website id", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    await countInstall(get("/r/approval-step.json", { ip: "203.0.113.61" }));
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("UMAMI_WEBSITE_ID", "");
    await countInstall(get("/r/approval-step.json", { ip: "203.0.113.61" }));
    expect(send).not.toHaveBeenCalled();
  });

  it("warns when Umami drops the event as a bot", async () => {
    send.mockResolvedValue(new Response('{"beep":"boop"}'));
    await countInstall(get("/r/approval-step.json", { ip: "203.0.113.63" }));
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("did not count it"));
  });

  it("never throws when Umami is down", async () => {
    send.mockRejectedValue(new Error("offline"));
    await expect(countInstall(get("/r/approval-step.json", { ip: "203.0.113.62" }))).resolves.toBeUndefined();
  });
});
