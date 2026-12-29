import { ARABIC_WEEKDAYS, AutoDateData, HijriDateParts } from '../types/activity';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toWesternDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

export function toArabicDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => ARABIC_DIGITS[Number(d)]);
}

export function getTodayHijriParts(referenceDate: Date = new Date()): HijriDateParts {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(referenceDate);
    const day = parts.find((p) => p.type === 'day')?.value ?? '01';
    const month = parts.find((p) => p.type === 'month')?.value ?? '01';
    const yearRaw = parts.find((p) => p.type === 'year')?.value ?? '1447';
    const year = yearRaw.replace(/\D/g, '').slice(0, 4) || '1447';
    return { day, month, year };
  } catch {
    return { day: '01', month: '01', year: '1447' };
  }
}

export function getTodayArabicWeekday(referenceDate: Date = new Date()): string {
  return ARABIC_WEEKDAYS[referenceDate.getDay()] ?? 'الأحد';
}

export function formatHijriDateDisplay(parts: HijriDateParts): string {
  const day = parts.day.trim();
  const month = parts.month.trim();
  const year = parts.year.trim() || '1447';

  if (!day && !month) {
    return `   /   / ${toArabicDigits(year)}هـ`;
  }
  return `${toArabicDigits(day || '  ')} / ${toArabicDigits(month || '  ')} / ${toArabicDigits(year)}هـ`;
}

export function formatHijriDateCompact(parts: HijriDateParts): string {
  const day = parts.day.trim();
  const month = parts.month.trim();
  const year = parts.year.trim() || '1447';
  if (!day && !month) return '';
  return `${day}/${month}/${year}هـ`;
}

export function createAutoDates(referenceDate: Date = new Date()): AutoDateData {
  const todayHijri = getTodayHijriParts(referenceDate);
  const todayDay = getTodayArabicWeekday(referenceDate);
  const formatted = formatHijriDateCompact(todayHijri);

  return {
    startDay: todayDay,
    startDate: { ...todayHijri },
    endDay: todayDay,
    endDate: { ...todayHijri },
    teacherSignDate: formatted,
    leaderSignDate: formatted,
  };
}
