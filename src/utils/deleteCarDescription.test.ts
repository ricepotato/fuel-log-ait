import { describe, expect, it } from "vitest";
import { deleteCarDescription } from "./deleteCarDescription";

const CAR = { name: "내 차", fuelType: "gasoline" } as const;

describe("deleteCarDescription", () => {
  it("주유 기록과 정비 기록이 모두 지워진다고 알려줘요", () => {
    expect(deleteCarDescription(CAR, 31, 10)).toContain(
      "내 차의 주유 기록 31개와 정비 기록 10개도 모두 삭제되고",
    );
  });

  it("정비 기록만 있어도 알려줘요", () => {
    expect(deleteCarDescription(CAR, 0, 10)).toContain(
      "내 차의 정비 기록 10개도 모두 삭제되고",
    );
  });

  it("전기차는 충전 기록이라고 불러요", () => {
    expect(
      deleteCarDescription({ ...CAR, fuelType: "electric" }, 3, 0),
    ).toContain("충전 기록 3개도 모두 삭제되고");
  });

  it("기록이 없으면 삭제할지만 물어요", () => {
    expect(deleteCarDescription(CAR, 0, 0)).toBe("내 차을(를) 삭제할까요?");
  });
});
