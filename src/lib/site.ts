/**
 * Where the site lives. Set NEXT_PUBLIC_SITE_URL to move to a custom domain: every page, the sitemap,
 * the social images and the registry files read it from here. No trailing slash.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nodeloop.vercel.app").replace(/\/$/, "");

export const SITE_HOST = new URL(SITE_URL).host;

export const REPO_URL = "https://github.com/Guhan3132/nodeloop";

/**
 * Release dates, so the sitemap reports when a page really changed instead of the build time.
 * 1.0.0 is the first release; nothing before it is recorded. Set its date to the day it goes live.
 */
export const RELEASES: Record<string, string> = {
  "1.0.0": "2027-01-01",
  "1.1.0": "2027-01-01",
};
