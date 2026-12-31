export const PERIODS = ["Last 7 Days", "Last 30 Days", "Last 90 Days"] as const;

/** The first date (YYYY-MM-DD) inside the period; empty for all time. */
export const since = (period: string) => {
  const days = Number(period.match(/\d+/)?.[0]);
  return days ? new Date(Date.now() - days * 864e5).toISOString().slice(0, 10) : "";
};
