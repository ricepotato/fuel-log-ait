/** 이 일수보다 크게 차이나면 저장하기 전에 날짜를 한 번 더 확인해요. */
export const DATE_GAP_LIMIT_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface DateGap {
  /** 비교한 날짜. 기존 기록이 없으면 오늘이에요. */
  baseDate: string;
  /** 기존 기록과 비교했는지, 오늘과 비교했는지 */
  base: "log" | "today";
  days: number;
}

/** 기기 시간대 기준 YYYY-MM-DD */
export function toLocalDateString(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function daysBetween(a: string, b: string): number {
  return Math.round(Math.abs(Date.parse(a) - Date.parse(b)) / DAY_MS);
}

export function formatKoreanDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return `${year}년 ${month}월 ${day}일`;
}

/**
 * 가장 최근 기록과 날짜가 크게 차이나면 그 차이를, 아니면 null 을 반환해요.
 * 오랜만에 주유한 날에는 묻지 않도록 오늘과 가까운 날짜는 넘어가요.
 */
export function findLargeDateGap(
  date: string,
  logDates: string[],
  today: string,
): DateGap | null {
  const daysFromToday = daysBetween(date, today);
  if (daysFromToday <= DATE_GAP_LIMIT_DAYS) return null;

  if (logDates.length === 0) {
    return { baseDate: today, base: "today", days: daysFromToday };
  }
  const latest = logDates.reduce((a, b) => (a > b ? a : b));
  const days = daysBetween(date, latest);
  return days > DATE_GAP_LIMIT_DAYS
    ? { baseDate: latest, base: "log", days }
    : null;
}
