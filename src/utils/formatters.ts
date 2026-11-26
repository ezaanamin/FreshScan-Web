/**
 * Comprehensive Currency and Timezone formatters and options for FreshScan.
 * Reflects globally across all pages, metrics, and headers.
 */

export interface CurrencyOption {
  value: string;
  label: string;
  code: string;
  symbol: string;
  position: 'prefix' | 'suffix';
}

export const ALL_CURRENCIES: CurrencyOption[] = [
  { value: 'USD', label: 'USD — US Dollar ($)', code: 'USD', symbol: '$', position: 'prefix' },
  { value: 'EUR', label: 'EUR — Euro (€)', code: 'EUR', symbol: '€', position: 'prefix' },
  { value: 'GBP', label: 'GBP — British Pound (£)', code: 'GBP', symbol: '£', position: 'prefix' },
  { value: 'CAD', label: 'CAD — Canadian Dollar (C$)', code: 'CAD', symbol: 'C$', position: 'prefix' },
  { value: 'AUD', label: 'AUD — Australian Dollar (A$)', code: 'AUD', symbol: 'A$', position: 'prefix' },
  { value: 'JPY', label: 'JPY — Japanese Yen (¥)', code: 'JPY', symbol: '¥', position: 'prefix' },
  { value: 'CNY', label: 'CNY — Chinese Yuan (¥)', code: 'CNY', symbol: '¥', position: 'prefix' },
  { value: 'INR', label: 'INR — Indian Rupee (₹)', code: 'INR', symbol: '₹', position: 'prefix' },
  { value: 'PKR', label: 'PKR — Pakistani Rupee (Rs)', code: 'PKR', symbol: 'Rs ', position: 'prefix' },
  { value: 'AED', label: 'AED — UAE Dirham (AED)', code: 'AED', symbol: 'AED ', position: 'prefix' },
  { value: 'SAR', label: 'SAR — Saudi Riyal (SAR)', code: 'SAR', symbol: 'SAR ', position: 'prefix' },
  { value: 'CHF', label: 'CHF — Swiss Franc (CHF)', code: 'CHF', symbol: 'CHF ', position: 'prefix' },
  { value: 'SGD', label: 'SGD — Singapore Dollar (S$)', code: 'SGD', symbol: 'S$', position: 'prefix' },
  { value: 'NZD', label: 'NZD — New Zealand Dollar (NZ$)', code: 'NZD', symbol: 'NZ$', position: 'prefix' },
  { value: 'BRL', label: 'BRL — Brazilian Real (R$)', code: 'BRL', symbol: 'R$', position: 'prefix' },
  { value: 'MXN', label: 'MXN — Mexican Peso (Mex$)', code: 'MXN', symbol: 'Mex$', position: 'prefix' },
  { value: 'ZAR', label: 'ZAR — South African Rand (R)', code: 'ZAR', symbol: 'R', position: 'prefix' },
  { value: 'TRY', label: 'TRY — Turkish Lira (₺)', code: 'TRY', symbol: '₺', position: 'prefix' },
  { value: 'KRW', label: 'KRW — South Korean Won (₩)', code: 'KRW', symbol: '₩', position: 'prefix' },
  { value: 'SEK', label: 'SEK — Swedish Krona (kr)', code: 'SEK', symbol: ' kr', position: 'suffix' },
  { value: 'NOK', label: 'NOK — Norwegian Krone (kr)', code: 'NOK', symbol: ' kr', position: 'suffix' },
  { value: 'DKK', label: 'DKK — Danish Krone (kr)', code: 'DKK', symbol: ' kr', position: 'suffix' },
  { value: 'PLN', label: 'PLN — Polish Zloty (zł)', code: 'PLN', symbol: ' zł', position: 'suffix' },
  { value: 'THB', label: 'THB — Thai Baht (฿)', code: 'THB', symbol: '฿', position: 'prefix' },
  { value: 'MYR', label: 'MYR — Malaysian Ringgit (RM)', code: 'MYR', symbol: 'RM ', position: 'prefix' },
  { value: 'IDR', label: 'IDR — Indonesian Rupiah (Rp)', code: 'IDR', symbol: 'Rp ', position: 'prefix' },
  { value: 'PHP', label: 'PHP — Philippine Peso (₱)', code: 'PHP', symbol: '₱', position: 'prefix' },
  { value: 'VND', label: 'VND — Vietnamese Dong (₫)', code: 'VND', symbol: '₫', position: 'suffix' },
  { value: 'EGP', label: 'EGP — Egyptian Pound (E£)', code: 'EGP', symbol: 'E£ ', position: 'prefix' },
  { value: 'NGN', label: 'NGN — Nigerian Naira (₦)', code: 'NGN', symbol: '₦', position: 'prefix' },
  { value: 'KWD', label: 'KWD — Kuwaiti Dinar (KD)', code: 'KWD', symbol: 'KD ', position: 'prefix' },
  { value: 'QAR', label: 'QAR — Qatari Riyal (QR)', code: 'QAR', symbol: 'QR ', position: 'prefix' },
];

export const ALL_TIMEZONES = [
  { value: 'UTC', label: 'UTC (UTC+00:00)' },
  { value: 'America/New_York', label: 'America/New_York (EST / EDT, UTC-05:00)' },
  { value: 'America/Chicago', label: 'America/Chicago (CST / CDT, UTC-06:00)' },
  { value: 'America/Denver', label: 'America/Denver (MST / MDT, UTC-07:00)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST / PDT, UTC-08:00)' },
  { value: 'America/Toronto', label: 'America/Toronto (EST, UTC-05:00)' },
  { value: 'America/Vancouver', label: 'America/Vancouver (PST, UTC-08:00)' },
  { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo (BRT, UTC-03:00)' },
  { value: 'Europe/London', label: 'Europe/London (GMT / BST, UTC+00:00)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (CET / CEST, UTC+01:00)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (CET / CEST, UTC+01:00)' },
  { value: 'Europe/Zurich', label: 'Europe/Zurich (CET, UTC+01:00)' },
  { value: 'Europe/Amsterdam', label: 'Europe/Amsterdam (CET, UTC+01:00)' },
  { value: 'Europe/Rome', label: 'Europe/Rome (CET, UTC+01:00)' },
  { value: 'Europe/Madrid', label: 'Europe/Madrid (CET, UTC+01:00)' },
  { value: 'Europe/Moscow', label: 'Europe/Moscow (MSK, UTC+03:00)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (GST, UTC+04:00)' },
  { value: 'Asia/Riyadh', label: 'Asia/Riyadh (AST, UTC+03:00)' },
  { value: 'Asia/Karachi', label: 'Asia/Karachi (PKT, UTC+05:00)' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST, UTC+05:30)' },
  { value: 'Asia/Dhaka', label: 'Asia/Dhaka (BST, UTC+06:00)' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok (ICT, UTC+07:00)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT, UTC+08:00)' },
  { value: 'Asia/Hong_Kong', label: 'Asia/Hong_Kong (HKT, UTC+08:00)' },
  { value: 'Asia/Shanghai', label: 'Asia/Shanghai (CST, UTC+08:00)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST, UTC+09:00)' },
  { value: 'Asia/Seoul', label: 'Asia/Seoul (KST, UTC+09:00)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (AEST / AEDT, UTC+10:00)' },
  { value: 'Australia/Melbourne', label: 'Australia/Melbourne (AEST, UTC+10:00)' },
  { value: 'Australia/Perth', label: 'Australia/Perth (AWST, UTC+08:00)' },
  { value: 'Pacific/Auckland', label: 'Pacific/Auckland (NZST / NZDT, UTC+12:00)' },
  { value: 'Pacific/Honolulu', label: 'Pacific/Honolulu (HST, UTC-10:00)' },
];

export const ALL_TIME_FORMATS = [
  { value: '24h', label: '24-hour clock (e.g. 14:30)' },
  { value: '12h', label: '12-hour clock (e.g. 02:30 PM)' },
];

/**
 * Resolves a currency setting string into a CurrencyOption object.
 */
export const resolveCurrency = (setting?: string): CurrencyOption => {
  if (!setting) return ALL_CURRENCIES[0];

  const found = ALL_CURRENCIES.find((c) => {
    return (
      c.code.toLowerCase() === setting.toLowerCase() ||
      c.value.toLowerCase() === setting.toLowerCase() ||
      c.label.toLowerCase() === setting.toLowerCase() ||
      setting.toUpperCase().includes(c.code)
    );
  });

  return found || ALL_CURRENCIES[0];
};

/**
 * Formats a numeric price using the active currency symbol and positioning.
 * e.g. formatCurrency(22.5, 'USD') -> "$22.50"
 * e.g. formatCurrency(22.5, 'EUR') -> "€22.50"
 * e.g. formatCurrency(22.5, 'SEK') -> "22.50 kr"
 * e.g. formatCurrency(22.5, 'PKR') -> "Rs 22.50"
 */
export const formatCurrency = (
  amount: number | string | undefined | null,
  currencySetting?: string
): string => {
  const num = typeof amount === 'number' ? amount : parseFloat(String(amount || 0));
  if (isNaN(num)) return '$0.00';

  const currency = resolveCurrency(currencySetting);
  const formattedNum = num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (currency.position === 'suffix') {
    return `${formattedNum}${currency.symbol}`;
  }
  return `${currency.symbol}${formattedNum}`;
};

/**
 * Returns just the currency symbol, e.g. "$", "€", "£", "Rs"
 */
export const getCurrencySymbol = (currencySetting?: string): string => {
  return resolveCurrency(currencySetting).symbol.trim();
};

/**
 * Returns just the currency ISO code, e.g. "USD", "EUR", "PKR"
 */
export const getCurrencyCode = (currencySetting?: string): string => {
  return resolveCurrency(currencySetting).code;
};

/**
 * Formats a 24h time string like "14:30" or "06:00" according to timeFormat ('12h' | '24h')
 */
export const formatShiftTimeString = (
  timeStr: string,
  timeFormat: '12h' | '24h' = '24h'
): string => {
  if (!timeStr) return '';
  if (timeFormat === '24h') return timeStr;

  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;

  const hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  if (isNaN(hours)) return timeStr;

  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  const padH = h12 < 10 ? `0${h12}` : `${h12}`;

  return `${padH}:${minutes} ${ampm}`;
};

/**
 * Formats live header date & time in the specified timezone and format.
 */
export const formatLiveDateTimeHeader = (
  date: Date = new Date(),
  timezoneSetting: string = 'UTC',
  timeFormat: '12h' | '24h' = '24h'
): { dateStr: string; timeStr: string; tzCode: string } => {
  // Extract IANA identifier e.g. "Asia/Karachi" from "Asia/Karachi" or "Asia/Karachi (PKT, UTC+05:00)"
  const tzClean = timezoneSetting.split(' ')[0].trim();

  let timeZoneId = 'UTC';
  try {
    // Validate if browser supports this timezone
    Intl.DateTimeFormat(undefined, { timeZone: tzClean });
    timeZoneId = tzClean;
  } catch {
    timeZoneId = 'UTC';
  }

  try {
    const dateOptions: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: timeZoneId,
    };

    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: timeFormat === '12h',
      timeZone: timeZoneId,
      timeZoneName: 'short',
    };

    const dateStr = date.toLocaleDateString('en-US', dateOptions).toUpperCase();
    const timeFormatted = date.toLocaleTimeString('en-US', timeOptions);

    // Split time and time zone name e.g. "15:46 PKT"
    return {
      dateStr,
      timeStr: timeFormatted,
      tzCode: timeZoneId.split('/')[1]?.replace('_', ' ') || timeZoneId,
    };
  } catch {
    return {
      dateStr: date.toLocaleDateString('en-US').toUpperCase(),
      timeStr: date.toLocaleTimeString('en-US'),
      tzCode: timeZoneId,
    };
  }
};

/**
 * Convenience helper returning full live date & time string e.g. "SAT, NOV 21, 2026 · 03:45 PM PKT"
 */
export const formatLiveDateTimeString = (
  date: Date = new Date(),
  timezoneSetting: string = 'UTC',
  timeFormat: '12h' | '24h' = '12h'
): string => {
  const { dateStr, timeStr } = formatLiveDateTimeHeader(date, timezoneSetting, timeFormat);
  return `${dateStr} · ${timeStr}`;
};

