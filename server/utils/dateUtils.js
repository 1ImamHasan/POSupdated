const TIMEZONE = process.env.TZ || 'Asia/Dhaka';
const BD_OFFSET = '+06:00';

/**
 * Returns YYYY-MM-DD string in Bangladesh timezone.
 */
function getDhakaDateString(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

/**
 * Returns date parts { year, month, day } as numbers in Bangladesh timezone.
 */
function getDhakaDateParts(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(d);
  const findPart = (t) => parseInt(parts.find(p => p.type === t)?.value || '0', 10);
  return {
    year: findPart('year'),
    month: findPart('month'),
    day: findPart('day'),
  };
}

/**
 * Parses any date input (YYYY-MM-DD string, ISO string, timestamp, or Date)
 * and returns the YYYY-MM-DD representation in Dhaka timezone.
 */
function parseToDhakaYMD(input) {
  if (!input) return getDhakaDateString();
  if (typeof input === 'string') {
    const match = input.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }
  return getDhakaDateString(input);
}

/**
 * Returns a UTC Date object representing 00:00:00.000 in Dhaka time for the given date.
 */
function getDhakaStartOfDay(input = new Date()) {
  const ymd = parseToDhakaYMD(input);
  if (!ymd) return null;
  return new Date(`${ymd}T00:00:00.000${BD_OFFSET}`);
}

/**
 * Returns a UTC Date object representing 23:59:59.999 in Dhaka time for the given date.
 */
function getDhakaEndOfDay(input = new Date()) {
  const ymd = parseToDhakaYMD(input);
  if (!ymd) return null;
  return new Date(`${ymd}T23:59:59.999${BD_OFFSET}`);
}

/**
 * Builds an array of objects for the last `daysCount` days in Dhaka time.
 * For each day, returns start of day in Dhaka time and the bucket key 'YYYY-M-D'
 * matching MongoDB's { $year, $month, $dayOfMonth } in Asia/Dhaka.
 */
function getDhakaPastDays(daysCount = 30) {
  const result = [];
  const now = new Date();
  const todayYMD = getDhakaDateString(now);
  const [ty, tm, td] = todayYMD.split('-').map(Number);

  for (let i = daysCount - 1; i >= 0; i--) {
    // Generate date in UTC representing midnight Dhaka time (Dhaka is UTC+6, so 00:00 Dhaka is 18:00 prev day UTC)
    const baseDate = new Date(Date.UTC(ty, tm - 1, td - i, -6, 0, 0, 0));
    const parts = getDhakaDateParts(baseDate);
    const ymd = `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
    const key = `${parts.year}-${parts.month}-${parts.day}`;
    result.push({
      date: baseDate,
      ymd,
      key,
      parts,
    });
  }
  return result;
}

/**
 * Resolves standard report date ranges ('today', 'week', 'month', 'custom') in Asia/Dhaka.
 * Always returns UTC Date objects bounded to exact Dhaka day boundaries.
 */
function resolveDhakaDateRange(filterType, rawStartDate, rawEndDate) {
  const now = new Date();

  if (filterType === 'today') {
    return {
      start: getDhakaStartOfDay(now),
      end:   getDhakaEndOfDay(now),
    };
  }

  if (filterType === 'week') {
    // Monday-start week in Dhaka time
    const parts = getDhakaDateParts(now);
    const weekdayParts = new Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, weekday: 'short' }).format(now);
    const daysMap = { 'Mon': 0, 'Tue': 1, 'Wed': 2, 'Thu': 3, 'Fri': 4, 'Sat': 5, 'Sun': 6 };
    const diffToMonday = daysMap[weekdayParts] ?? 0;

    const mondayStart = new Date(Date.UTC(parts.year, parts.month - 1, parts.day - diffToMonday, -6, 0, 0, 0));
    const sundayEnd   = new Date(Date.UTC(parts.year, parts.month - 1, parts.day - diffToMonday + 6, 17, 59, 59, 999));

    return {
      start: mondayStart,
      end:   sundayEnd,
    };
  }

  if (filterType === 'month') {
    const parts = getDhakaDateParts(now);
    const startYMD = `${parts.year}-${String(parts.month).padStart(2, '0')}-01`;
    const nextMonth = parts.month === 12 ? 1 : parts.month + 1;
    const nextYear  = parts.month === 12 ? parts.year + 1 : parts.year;
    const nextMonthStart = new Date(`${nextYear}-${String(nextMonth).padStart(2, '0')}-01T00:00:00.000${BD_OFFSET}`);
    const monthEnd = new Date(nextMonthStart.getTime() - 1);

    return {
      start: new Date(`${startYMD}T00:00:00.000${BD_OFFSET}`),
      end:   monthEnd,
    };
  }

  // Custom or startDate/endDate specified
  let start = null;
  let end = null;
  if (rawStartDate) {
    start = getDhakaStartOfDay(rawStartDate);
  }
  if (rawEndDate) {
    end = getDhakaEndOfDay(rawEndDate);
  }
  if (start || end) {
    return { start, end };
  }

  return null;
}

/**
 * Generates ddmmyy key in Asia/Dhaka for daily invoice sequencing.
 */
function getDhakaInvoiceDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    day:   '2-digit',
    month: '2-digit',
    year:  '2-digit',
  }).formatToParts(date);
  const day   = parts.find(p => p.type === 'day').value;
  const month = parts.find(p => p.type === 'month').value;
  const year  = parts.find(p => p.type === 'year').value;
  return `${day}${month}${year}`;
}

module.exports = {
  TIMEZONE,
  BD_OFFSET,
  getDhakaDateString,
  getDhakaDateParts,
  parseToDhakaYMD,
  getDhakaStartOfDay,
  getDhakaEndOfDay,
  getDhakaPastDays,
  resolveDhakaDateRange,
  getDhakaInvoiceDateKey,
};
