export type DateTimeInput = string | number | Date | null | undefined;

interface FormatDateTimeOptions {
  locale?: string;
  timeZone?: string;
}

function getBrowserTimeZone(): string | undefined {
  if (typeof Intl === "undefined") return undefined;

  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

export function toValidDate(value: DateTimeInput): Date | null {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatAppDate(
  value: DateTimeInput,
  options: FormatDateTimeOptions = {}
): string {
  const date = toValidDate(value);
  if (!date) return "-";

  return new Intl.DateTimeFormat(options.locale ?? "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: options.timeZone ?? getBrowserTimeZone(),
  }).format(date);
}

export function formatAppTime(
  value: DateTimeInput,
  options: FormatDateTimeOptions = {}
): string {
  const date = toValidDate(value);
  if (!date) return "";

  return new Intl.DateTimeFormat(options.locale ?? "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: options.timeZone ?? getBrowserTimeZone(),
  }).format(date);
}

export function formatAppDateTime(
  value: DateTimeInput,
  options: FormatDateTimeOptions = {}
): { date: string; time: string } {
  return {
    date: formatAppDate(value, options),
    time: formatAppTime(value, options),
  };
}
