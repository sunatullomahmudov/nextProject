export default function formatCycleDates(start: string | null, end: string | null) {
  const format = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

  if (start && end) return `${format.format(new Date(start))} – ${format.format(new Date(end))}`;
  if (start) return `Starts ${format.format(new Date(start))}`;
  if (end) return `Ends ${format.format(new Date(end))}`;
  return "No dates set";
}
