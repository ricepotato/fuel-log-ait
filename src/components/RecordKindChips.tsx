import type { RecordKindFilter } from "../context/FuelLogFilterContext";

const RECORD_KIND_OPTIONS: RecordKindFilter[] = ["all", "fuel", "maintenance"];

/** 목록과 통계 화면에서 전체 / 주유 / 정비 중 볼 기록을 골라요. */
export function RecordKindChips({
  value,
  onChange,
  fuelLabel,
  compact = false,
}: {
  value: RecordKindFilter;
  onChange: (kind: RecordKindFilter) => void;
  fuelLabel: string;
  /** 제목 옆처럼 좁은 자리에서는 버튼 여백을 줄여요. */
  compact?: boolean;
}) {
  const labels: Record<RecordKindFilter, string> = {
    all: "전체",
    fuel: fuelLabel,
    maintenance: "정비",
  };
  return (
    <div
      role="tablist"
      aria-label="기록 종류"
      style={{ display: "flex", flexShrink: 0, gap: compact ? 6 : 8 }}
    >
      {RECORD_KIND_OPTIONS.map((kind) => {
        const selected = value === kind;
        return (
          <button
            key={kind}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(kind)}
            style={{
              padding: compact ? "6px 10px" : "6px 14px",
              borderRadius: 16,
              border: `1.5px solid ${selected ? "#3182F6" : "#E5E8EB"}`,
              backgroundColor: selected ? "#EBF3FF" : "white",
              color: selected ? "#3182F6" : "#4E5968",
              fontSize: 13,
              fontWeight: selected ? 700 : 500,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {labels[kind]}
          </button>
        );
      })}
    </div>
  );
}
