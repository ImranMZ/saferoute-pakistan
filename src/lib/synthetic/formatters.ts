export function categoryLabel(value: string): string {
  return value.replaceAll("_", " ").split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

export function categorySummary(value: string, city: string): string {
  return `An illustrative community report concerning ${categoryLabel(value).toLowerCase()} in ${city}. This generated example does not describe a real incident.`;
}
