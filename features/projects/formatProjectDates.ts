export default function formatProjectDates(start: string | null, end: string | null) {
  const format = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

  if (start && end) return `${format.format(new Date(start))} – ${format.format(new Date(end))}`;
  if (start) return `Starts ${format.format(new Date(start))}`;
  if (end) return `Ends ${format.format(new Date(end))}`;
  return "No dates set";
}

export function toProjectDate(value: string, previous: string | null | undefined, time: string) {
  if (!value) return null;
  if (previous && value === previous.slice(0, 10)) return previous;
  return `${value}T${time}Z`;
}
