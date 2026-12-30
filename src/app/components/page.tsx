import { redirect } from "next/navigation";
import { firstAvailable } from "@/components/storybook/names";

/** /components opens the first released pattern. */
export default function ComponentsIndex() {
  redirect(`/components/${firstAvailable()?.slug ?? "approval-step"}`);
}
