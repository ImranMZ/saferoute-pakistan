import { redirect } from "next/navigation";

// The former Explore map duplicated the unified Safety Map workspace.
// Keep the old URL working for bookmarks while maintaining one canonical map.
export default function ExploreRedirect() {
  redirect("/safety-map");
}
