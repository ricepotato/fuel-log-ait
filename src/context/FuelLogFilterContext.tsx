import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

/** 목록에 보여줄 기록 종류예요. */
export type RecordKindFilter = "all" | "fuel" | "maintenance";

interface FuelLogFilterState {
  selectedYear: number;
  selectedMonthIndex: number;
  setSelectedYear: (year: number) => void;
  setSelectedMonthIndex: (index: number) => void;
  recordKind: RecordKindFilter;
  setRecordKind: (kind: RecordKindFilter) => void;
}

const FuelLogFilterContext = createContext<FuelLogFilterState | null>(null);

export function FuelLogFilterProvider({ children }: { children: ReactNode }) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(
    new Date().getMonth(),
  );
  // 수정 화면에 다녀와도 고른 종류를 유지하려고 전역에 둬요.
  const [recordKind, setRecordKind] = useState<RecordKindFilter>("all");

  return (
    <FuelLogFilterContext.Provider
      value={{
        selectedYear,
        selectedMonthIndex,
        setSelectedYear,
        setSelectedMonthIndex,
        recordKind,
        setRecordKind,
      }}
    >
      {children}
    </FuelLogFilterContext.Provider>
  );
}

export function useFuelLogFilter() {
  const ctx = useContext(FuelLogFilterContext);
  if (!ctx) throw new Error("FuelLogFilterProvider가 필요합니다.");
  return ctx;
}
