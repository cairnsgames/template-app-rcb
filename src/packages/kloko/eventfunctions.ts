export const formatEventDate = (start_time: string, end_time: string) => {
  const startDate = new Date(start_time);
  const endDate = new Date(end_time);

  // Use the user's locale
  const userLocale = navigator.language || "en-US";

  // Abbreviated month name (e.g., Nov instead of November)
  const optionsDate: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
  const optionsTime: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hour12: false };

  const isSameDay = startDate.toDateString() === endDate.toDateString();

  if (isSameDay) {
    return `${startDate.toLocaleDateString(userLocale, optionsDate)}, starting at ${startDate.toLocaleTimeString(userLocale, optionsTime)}`;
  }
  return `${startDate.toLocaleDateString(userLocale, optionsDate)} - ${endDate.toLocaleDateString(userLocale, optionsDate)}`;
};

/** Each currency's most appropriate locale. */
const currencyLocaleMap: Record<string, string> = {
  USD: "en-US", // US Dollar
  EUR: "de-DE", // Euro
  GBP: "en-GB", // British Pound
  ZAR: "en-ZA", // South African Rand
  JPY: "ja-JP", // Japanese Yen
  INR: "en-IN", // Indian Rupee
  AUD: "en-AU", // Australian Dollar
  CAD: "en-CA", // Canadian Dollar
  CNY: "zh-CN", // Chinese Yuan
};

export const formatPrice = (currency = "ZAR", amount: number | string) => {
  // Use the correct locale for the currency or fallback to 'en-US'
  const locale = currencyLocaleMap[currency] || "en-US";

  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "symbol", // Always use the symbol, not the code
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return formatter.format(Number(amount));
};
