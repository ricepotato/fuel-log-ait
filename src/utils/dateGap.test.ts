import { describe, expect, it } from "vitest";
import {
  findLargeDateGap,
  formatKoreanDate,
  toLocalDateString,
} from "./dateGap";

const TODAY = "2026-12-29";

describe("findLargeDateGap", () => {
  it("연도를 잘못 읽은 날짜는 최근 기록과의 차이를 알려줘요", () => {
    expect(
      findLargeDateGap("2024-12-26", ["2026-12-10", "2026-11-20"], TODAY),
    ).toEqual({ baseDate: "2026-12-10", base: "log", days: 714 });
  });

  it("미래 날짜도 확인해요", () => {
    expect(findLargeDateGap("2027-12-26", ["2026-12-10"], TODAY)?.days).toBe(
      381,
    );
  });

  it("30일까지는 묻지 않고 31일부터 물어요", () => {
    expect(findLargeDateGap("2026-11-10", ["2026-12-10"], TODAY)).toBeNull();
    expect(findLargeDateGap("2026-11-09", ["2026-12-10"], TODAY)?.days).toBe(
      31,
    );
  });

  it("오랜만에 주유해도 오늘과 가까운 날짜면 묻지 않아요", () => {
    expect(findLargeDateGap("2026-12-29", ["2026-06-01"], TODAY)).toBeNull();
  });

  it("기존 기록이 없으면 오늘과 비교해요", () => {
    expect(findLargeDateGap("2024-12-26", [], TODAY)).toEqual({
      baseDate: TODAY,
      base: "today",
      days: 733,
    });
    expect(findLargeDateGap("2026-12-24", [], TODAY)).toBeNull();
  });
});

it("날짜를 표시용으로 바꿔요", () => {
  expect(formatKoreanDate("2024-12-06")).toBe("2024년 12월 6일");
  expect(toLocalDateString(new Date(2026, 0, 5, 3))).toBe("2026-01-05");
});
