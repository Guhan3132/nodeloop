import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApprovalFixture } from "./fixture";

export const metadata: Metadata = {
  title: "Approval fixture (e2e)",
  robots: { index: false, follow: false },
};

/**
 * Dev and test only: the fixture the Playwright suite in e2e/ runs against.
 * It renders every ApprovalStep state we check, each in a light and a dark block.
 * Production builds 404 here.
 */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ApprovalFixture />;
}
