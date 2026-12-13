import { useNavigate } from "react-router-dom";

export type RecordType = "fuel" | "maintenance";

const RECORD_PATHS: Record<RecordType, string> = {
  fuel: "/fuel/new",
  maintenance: "/maintenance/new",
};

/**
 * 기록 추가 화면 상단에서 주유 / 정비 입력 화면을 바꿔요.
 * 화면을 바꿔도 뒤로가기가 목록으로 가도록 replace 로 이동해요.
 */
export function RecordTypeToggle({
  value,
  fuelLabel = "주유",
}: {
  value: RecordType;
  fuelLabel?: string;
}) {
  const navigate = useNavigate();
  const options: { type: RecordType; label: string }[] = [
    { type: "fuel", label: fuelLabel },
    { type: "maintenance", label: "정비" },
  ];

  return (
    <div
      role="tablist"
      aria-label="기록 종류"
      style={{
        display: "flex",
        marginRight: 24,
        padding: 3,
        borderRadius: 10,
        backgroundColor: "#F2F4F6",
      }}
    >
      {options.map(({ type, label }) => {
        const selected = value === type;
        return (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => {
              if (!selected) navigate(RECORD_PATHS[type], { replace: true });
            }}
            style={{
              padding: "6px 14px",
              border: "none",
              borderRadius: 8,
              backgroundColor: selected ? "white" : "transparent",
              boxShadow: selected ? "0 1px 3px rgba(0, 0, 0, 0.12)" : "none",
              color: selected ? "#191F28" : "#8B95A1",
              fontSize: 14,
              fontWeight: selected ? 700 : 500,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
