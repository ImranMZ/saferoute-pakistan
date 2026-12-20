import { redirect } from "next/navigation";

/** Legacy demonstration route. The shared workspace mode replaces this standalone experience. */
export default function ModerationSimulationLegacyRedirect() {
  redirect("/admin/reports");
}
