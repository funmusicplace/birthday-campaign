const rtf = new Intl.RelativeTimeFormat("en", { numeric: "always" });

const TIME_DIVISIONS: { amount: number; name: Intl.RelativeTimeFormatUnit }[] =
  [
    { amount: 60, name: "seconds" },
    { amount: 60, name: "minutes" },
    { amount: 24, name: "hours" },
    { amount: 7, name: "days" },
    { amount: 4.34524, name: "weeks" },
    { amount: 12, name: "months" },
    { amount: Number.POSITIVE_INFINITY, name: "years" },
  ];

export function formatTimeAgo(dateString: string): string {
  let duration = (new Date(dateString).getTime() - Date.now()) / 1000;

  for (const division of TIME_DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return rtf.format(Math.round(duration), division.name);
    }
    duration /= division.amount;
  }

  return dateString;
}

export const formatCurrency = (amount: number, currency?: string) => {
  return (amount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: currency ?? "USD",
    trailingZeroDisplay: "stripIfInteger",
  });
};

export const checkHasPurchased = () => {
  try {
    return localStorage.getItem("purchased") === "true";
  } catch {
    return false;
  }
};
