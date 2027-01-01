import type { MetadataRoute } from "next";
import { isAvailable, patterns } from "@/registry";
import { RELEASES, SITE_URL } from "@/lib/site";

const base = SITE_URL;
const latest = new Date(Object.values(RELEASES).sort().at(-1)!);

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: base, lastModified: latest, priority: 1 },
    { url: `${base}/get-started`, lastModified: latest, priority: 0.9 },
    { url: `${base}/about`, lastModified: latest, priority: 0.6 },
    { url: `${base}/tokens`, lastModified: latest, priority: 0.7 },
    { url: `${base}/customize`, lastModified: latest, priority: 0.6 },
    { url: `${base}/playground`, lastModified: latest, priority: 0.8 },
    { url: `${base}/guides/agent-ui-patterns`, lastModified: latest, priority: 0.8 },
    // Every pattern page: released ones with code and install, upcoming ones with their guidance readable now.
    ...patterns.map((p) =>
      isAvailable(p.slug)
        ? { url: `${base}/components/${p.slug}`, lastModified: new Date(RELEASES[p.since ?? "1.0.0"] ?? RELEASES["1.0.0"]), priority: 0.7 }
        : { url: `${base}/components/${p.slug}`, lastModified: latest, priority: 0.5 },
    ),
  ];
}
