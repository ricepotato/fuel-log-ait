import type { Car } from "../types/car";

/** 차를 지우면 주유(충전) 기록과 정비 기록도 함께 지워진다는 걸 알려주는 문구를 만들어요. */
export function deleteCarDescription(
  car: Pick<Car, "name" | "fuelType">,
  fuelLogCount: number,
  maintenanceLogCount: number,
): string {
  const fuelRecord = car.fuelType === "electric" ? "충전 기록" : "주유 기록";
  const records = [
    fuelLogCount > 0 ? `${fuelRecord} ${fuelLogCount}개` : null,
    maintenanceLogCount > 0 ? `정비 기록 ${maintenanceLogCount}개` : null,
  ].filter(Boolean);
  if (records.length === 0) return `${car.name}을(를) 삭제할까요?`;

  return `${car.name}의 ${records.join("와 ")}도 모두 삭제되고 되돌릴 수 없어요. 기록을 남기고 싶다면 먼저 데이터 내보내기로 저장해 주세요.`;
}
