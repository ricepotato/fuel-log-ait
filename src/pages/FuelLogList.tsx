import { ListRow, Tab } from "@toss/tds-mobile";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CarSwitchBottomSheet from "../components/CarSwitchBottomSheet";
import ReceiptScanBottomSheet from "../components/ReceiptScanBottomSheet";
import {
  useCars,
  useSelectedCarLogs,
  useSelectedCarMaintenanceLogs,
} from "../context/CarContext";
import {
  useFuelLogFilter,
  type RecordKindFilter,
} from "../context/FuelLogFilterContext";
import type { FuelLog } from "../types/fuelLog";
import type { MaintenanceLog } from "../types/maintenanceLog";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

// 정비 기록은 주유 기록과 구분되게 날짜 아이콘을 주황색으로 보여줘요.
const MAINTENANCE_ASSET_COLOR = "#F57800";
const MAINTENANCE_ASSET_BG = "#FFF3E5";

type Entry =
  | { kind: "fuel"; log: FuelLog }
  | { kind: "maintenance"; log: MaintenanceLog };

function isInMonth(date: string, year: number, month: number) {
  const d = new Date(date);
  return d.getFullYear() === year && d.getMonth() + 1 === month;
}

// 정비 항목이 길면 첫 항목과 개수만 보여줘요. 예: "타이어 위치 교환 외 1건"
const ITEMS_SUMMARY_MAX_CHARS = 10;
// 오른쪽 항목 칸이 넓어져 왼쪽 장소·주행거리가 두 줄로 밀리지 않게 최대 너비를 둬요.
const ITEMS_SUMMARY_MAX_WIDTH = 150;

function summarizeItems(items: string[]): string {
  const joined = items.join(", ");
  if (items.length === 1 || joined.length <= ITEMS_SUMMARY_MAX_CHARS) {
    return joined;
  }
  return `${items[0]} 외 ${items.length - 1}건`;
}

export function FuelLogList() {
  const navigate = useNavigate();
  const {
    selectedYear,
    selectedMonthIndex,
    setSelectedYear,
    setSelectedMonthIndex,
    recordKind,
    setRecordKind,
  } = useFuelLogFilter();
  const logs = useSelectedCarLogs();
  const maintenanceLogs = useSelectedCarMaintenanceLogs();
  const { selectedCar } = useCars();
  const isElectric = selectedCar?.fuelType === "electric";

  const selectedMonth = MONTHS[selectedMonthIndex];

  const monthFuelLogs = logs.filter((log) =>
    isInMonth(log.date, selectedYear, selectedMonth),
  );
  const monthMaintenanceLogs = maintenanceLogs.filter((log) =>
    isInMonth(log.date, selectedYear, selectedMonth),
  );

  // 주유와 정비 기록을 날짜 최신순으로 섞고, 같은 날짜면 나중에 입력한 기록을 위에 둬요.
  const entries: Entry[] = [
    ...(recordKind !== "maintenance"
      ? monthFuelLogs.map((log) => ({ kind: "fuel" as const, log }))
      : []),
    ...(recordKind !== "fuel"
      ? monthMaintenanceLogs.map((log) => ({
          kind: "maintenance" as const,
          log,
        }))
      : []),
  ].sort((a, b) => {
    if (a.log.date !== b.log.date) return a.log.date > b.log.date ? -1 : 1;
    return Number(b.log.id) - Number(a.log.id);
  });

  return (
    // 아래 floating button 공간 확보를 위한 padding-bottom
    <main style={{ paddingBottom: 90 }}>
      {/* Year selector */}
      <YearSelector
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        onToday={() => {
          const today = new Date();
          setSelectedYear(today.getFullYear());
          setSelectedMonthIndex(today.getMonth());
        }}
      />
      {/* Month tabs */}
      <Tab fluid onChange={(index) => setSelectedMonthIndex(index)}>
        {MONTHS.map((m, i) => (
          <Tab.Item key={m} selected={selectedMonthIndex === i}>
            {m}월
          </Tab.Item>
        ))}
      </Tab>

      {/* 기록 종류 필터 */}
      <RecordKindChips
        value={recordKind}
        onChange={setRecordKind}
        fuelLabel={isElectric ? "충전" : "주유"}
      />

      {/* Monthly summary */}
      <MonthlySummary
        selectedMonth={selectedMonth}
        recordKind={recordKind}
        fuelLogs={recordKind === "maintenance" ? [] : monthFuelLogs}
        maintenanceLogs={recordKind === "fuel" ? [] : monthMaintenanceLogs}
        isElectric={isElectric}
      />

      {/* Record list */}
      {entries.map((entry, index) => {
        const border = index === 0 ? "none" : "indented";
        return entry.kind === "fuel" ? (
          <FuelLogRow
            key={`fuel-${entry.log.id}`}
            log={entry.log}
            isElectric={isElectric}
            border={border}
            onClick={() => navigate(`/fuel/${entry.log.id}`)}
          />
        ) : (
          <MaintenanceLogRow
            key={`maintenance-${entry.log.id}`}
            log={entry.log}
            border={border}
            onClick={() => navigate(`/maintenance/${entry.log.id}`)}
          />
        );
      })}

      <ReceiptScanButton />
      <AddLogButton recordKind={recordKind} />
    </main>
  );
}

function FuelLogRow({
  log,
  isElectric,
  border,
  onClick,
}: {
  log: FuelLog;
  isElectric: boolean;
  border: "none" | "indented";
  onClick: () => void;
}) {
  const day = new Date(log.date).getDate();
  const bottomParts = [
    log.location,
    log.odometer != null ? `${log.odometer.toLocaleString()}km` : null,
  ].filter(Boolean);
  // 전기차는 충전량(kWh)과 kWh당 단가, 그 외에는 주유량(L)과 리터당 금액을 보여줘요.
  const rightTop = isElectric
    ? log.kWh != null
      ? `${log.kWh}kWh`
      : "-"
    : log.liters != null
      ? `${log.liters}L`
      : "-";
  const unitPrice = isElectric ? log.pricePerkWh : log.pricePerLiter;
  const rightBottom =
    unitPrice != null
      ? `${unitPrice.toLocaleString()}원/${isElectric ? "kWh" : "L"}`
      : "";
  return (
    <ListRow
      onClick={onClick}
      border={border}
      left={
        <ListRow.AssetText shape="squircle" size="medium">
          {`${day}일`}
        </ListRow.AssetText>
      }
      contents={
        <ListRow.Texts
          type="2RowTypeA"
          top={`${log.totalPrice.toLocaleString()}원`}
          bottom={bottomParts.join(" · ")}
        />
      }
      right={
        <ListRow.Texts
          type="Right2RowTypeA"
          top={rightTop}
          bottom={rightBottom}
        />
      }
    />
  );
}

function MaintenanceLogRow({
  log,
  border,
  onClick,
}: {
  log: MaintenanceLog;
  border: "none" | "indented";
  onClick: () => void;
}) {
  const day = new Date(log.date).getDate();
  const bottomParts = [
    log.location,
    log.odometer != null ? `${log.odometer.toLocaleString()}km` : null,
  ].filter(Boolean);
  return (
    <ListRow
      onClick={onClick}
      border={border}
      left={
        <ListRow.AssetText
          shape="squircle"
          size="medium"
          color={MAINTENANCE_ASSET_COLOR}
          backgroundColor={MAINTENANCE_ASSET_BG}
        >
          {`${day}일`}
        </ListRow.AssetText>
      }
      contents={
        <ListRow.Texts
          type="2RowTypeA"
          top={
            log.totalPrice != null
              ? `${log.totalPrice.toLocaleString()}원`
              : "금액 미입력"
          }
          bottom={bottomParts.join(" · ")}
        />
      }
      right={
        <ListRow.Texts
          type="Right2RowTypeA"
          top={
            // 첫 항목 자체가 길면 말줄임으로 잘라요.
            <span
              title={log.items.join(", ")}
              style={{
                display: "inline-block",
                maxWidth: ITEMS_SUMMARY_MAX_WIDTH,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                verticalAlign: "bottom",
              }}
            >
              {summarizeItems(log.items)}
            </span>
          }
          bottom="정비"
        />
      }
    />
  );
}

const RECORD_KIND_OPTIONS: RecordKindFilter[] = ["all", "fuel", "maintenance"];

function RecordKindChips({
  value,
  onChange,
  fuelLabel,
}: {
  value: RecordKindFilter;
  onChange: (kind: RecordKindFilter) => void;
  fuelLabel: string;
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
      style={{ display: "flex", gap: 8, padding: "12px 24px" }}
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
              padding: "6px 14px",
              borderRadius: 16,
              border: `1.5px solid ${selected ? "#3182F6" : "#E5E8EB"}`,
              backgroundColor: selected ? "#EBF3FF" : "white",
              color: selected ? "#3182F6" : "#4E5968",
              fontSize: 13,
              fontWeight: selected ? 700 : 500,
              cursor: "pointer",
            }}
          >
            {labels[kind]}
          </button>
        );
      })}
    </div>
  );
}

function MonthlySummary({
  selectedMonth,
  recordKind,
  fuelLogs,
  maintenanceLogs,
  isElectric,
}: {
  selectedMonth: number;
  recordKind: RecordKindFilter;
  fuelLogs: FuelLog[];
  maintenanceLogs: MaintenanceLog[];
  isElectric: boolean;
}) {
  const fuelCount = fuelLogs.length;
  const maintenanceCount = maintenanceLogs.length;
  const fuelSpend = fuelLogs.reduce((sum, log) => sum + log.totalPrice, 0);
  const maintenanceSpend = maintenanceLogs.reduce(
    (sum, log) => sum + (log.totalPrice ?? 0),
    0,
  );
  // 전기차는 충전량(kWh), 그 외에는 주유량(L)을 합산해요.
  const amountOf = (log: FuelLog) => (isElectric ? log.kWh : log.liters);
  const totalAmount = fuelLogs.reduce(
    (sum, log) => sum + (amountOf(log) ?? 0),
    0,
  );
  const hasAnyAmount = fuelLogs.some((log) => amountOf(log) != null);
  const action = isElectric ? "충전" : "주유";
  const unit = isElectric ? "kWh" : "L";

  if (fuelCount + maintenanceCount === 0) {
    const kindName =
      recordKind === "fuel"
        ? `${action} 기록`
        : recordKind === "maintenance"
          ? "정비 기록"
          : "기록";
    return (
      <div
        style={{
          textAlign: "center",
          padding: "64px 0",
          color: "#8B95A1",
          fontSize: 15,
        }}
      >
        이 달의 {kindName}이 없어요!
      </div>
    );
  }

  const countParts = [
    fuelCount > 0
      ? `${action} ${fuelCount}회${hasAnyAmount ? ` · 총 ${totalAmount.toFixed(1)}${unit}` : ""}`
      : null,
    maintenanceCount > 0 ? `정비 ${maintenanceCount}회` : null,
  ].filter(Boolean);
  // 주유 금액과 정비 금액이 모두 있을 때만 나눠서 보여줘요. 정비 금액이 없으면 "정비 0원" 대신 숨겨요.
  const showBreakdown = fuelCount > 0 && maintenanceSpend > 0;

  return (
    <div
      style={{
        padding: "14px 24px",
        backgroundColor: "#F9FAFB",
        borderBottom: "1px solid #E5E8EB",
      }}
    >
      <div style={{ fontSize: 13, color: "#8B95A1", marginBottom: 4 }}>
        {selectedMonth}월 · {countParts.join(" · ")}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color: "#191F28" }}>
        {(fuelSpend + maintenanceSpend).toLocaleString()}원
      </div>
      {showBreakdown && (
        <div style={{ fontSize: 13, color: "#4E5968", marginTop: 4 }}>
          {action} {fuelSpend.toLocaleString()}원 · 정비{" "}
          {maintenanceSpend.toLocaleString()}원
        </div>
      )}
    </div>
  );
}

function YearSelector({
  selectedYear,
  setSelectedYear,
  onToday,
}: {
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  onToday: () => void;
}) {
  const { selectedCar } = useCars();
  const [carSheetOpen, setCarSheetOpen] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: "24px 0 12px",
      }}
    >
      <button
        aria-label="차 전환"
        onClick={() => setCarSheetOpen(true)}
        style={{
          position: "absolute",
          left: 24,
          maxWidth: 96,
          background: "none",
          border: "1px solid #E5E8EB",
          borderRadius: 8,
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 600,
          color: "#4E5968",
          padding: "6px 10px",
          lineHeight: 1,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {selectedCar?.name ?? "내 차"} ▾
      </button>
      <CarSwitchBottomSheet
        open={carSheetOpen}
        onClose={() => setCarSheetOpen(false)}
      />
      <button
        onClick={() => setSelectedYear(selectedYear - 1)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: 22,
          color: "#4E5968",
          padding: "0 4px",
          lineHeight: 1,
        }}
      >
        ‹
      </button>
      <span style={{ fontSize: 17, fontWeight: 600, color: "#191F28" }}>
        {selectedYear}년
      </span>
      <button
        onClick={() => setSelectedYear(selectedYear + 1)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: 22,
          color: "#4E5968",
          padding: "0 4px",
          lineHeight: 1,
        }}
      >
        ›
      </button>
      <button
        onClick={onToday}
        style={{
          position: "absolute",
          right: 24,
          background: "none",
          border: "1px solid #E5E8EB",
          borderRadius: 8,
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 600,
          color: "#4E5968",
          padding: "6px 10px",
          lineHeight: 1,
        }}
      >
        이번 달
      </button>
    </div>
  );
}

function ReceiptScanButton() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleImageSelected(dataUri: string) {
    const commaIndex = dataUri.indexOf(",");
    const header = commaIndex !== -1 ? dataUri.slice(0, commaIndex) : "";
    const base64 = commaIndex !== -1 ? dataUri.slice(commaIndex + 1) : dataUri;
    const contentType = header.match(/:(.*?);/)?.[1] ?? "image/jpeg";
    console.log(`handleImageSelected ContentType: ${contentType}`);
    navigate("/receipt-loading", { state: { base64, contentType } });
  }

  return (
    <>
      <ReceiptScanBottomSheet
        open={open}
        onClose={() => setOpen(false)}
        onImageSelected={handleImageSelected}
      />
      <button
        aria-label="영수증 자동 인식"
        onClick={() => setOpen(true)}
        style={{
          position: "fixed",
          bottom: 32,
          right: 92,
          width: 56,
          height: 56,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: "1.5px solid #E5E8EB",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.10)",
          zIndex: 100,
        }}
      >
        <img src="/icon-camera.svg" alt="" width={24} height={24} />
      </button>
    </>
  );
}

function AddLogButton({ recordKind }: { recordKind: RecordKindFilter }) {
  const navigate = useNavigate();
  // 정비 기록만 보고 있으면 정비 기록 추가 화면으로 바로 가요.
  const isMaintenance = recordKind === "maintenance";
  return (
    <button
      aria-label={isMaintenance ? "새 정비 기록 추가" : "새 주유 기록 추가"}
      onClick={() => navigate(isMaintenance ? "/maintenance/new" : "/fuel/new")}
      style={{
        position: "fixed",
        bottom: 32,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: "50%",
        backgroundColor: "#3182F6",
        border: "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 16px rgba(49, 130, 246, 0.45)",
        zIndex: 100,
      }}
    >
      <span
        style={{ color: "white", fontSize: 32, lineHeight: 1, marginTop: -2 }}
      >
        +
      </span>
    </button>
  );
}
