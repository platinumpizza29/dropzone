// Must match the server's list (handlers.categories) and the landing page.
export const categories = [
  { value: "developer-tools", label: "Development & Tools" },
  { value: "ai-ml", label: "AI & Machine Learning" },
  { value: "security", label: "IT Operations & Security" },
  { value: "business", label: "Business & CRM" },
  { value: "data-infra", label: "Data & Cloud Infra" },
  { value: "productivity", label: "Productivity & Work" },
  { value: "media", label: "Media & Creative" },
  { value: "system", label: "System & Hardware" },
] as const;

export const categoryLabel = (value: string) =>
  categories.find((c) => c.value === value)?.label ?? "";
