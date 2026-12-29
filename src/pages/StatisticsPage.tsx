import { Button, Top } from "@toss/tds-mobile";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BannerAdComponent } from "../components/AdBanner";
import { RecordKindChips } from "../components/RecordKindChips";
import { RecordFormTitle } from "../components/RecordTypeToggle";
import { ADS_ENABLED } from "../config";
import {
  useCars,
  useSelectedCarLogs,
  useSelectedCarMaintenanceLogs,
} from "../context/CarContext";
import type { RecordKindFilter } from "../context/FuelLogFilterContext";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

function MonthlyBarChart({
  data,
  maxValue,
}: {
  data: number[];
  maxValue: number;
}) {
  const chartHeight = 160;
  const barWidth = 18;
  const gap = 8;
  const totalWidth = (barWidth + gap) * 12 - gap;

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${totalWidth} ${chartHeight + 28}`}
      style={{ overflow: "visible" }}
    >
      {data.map((value, i) => {
        const barHeight = maxValue > 0 ? (value / maxValue) * chartHeight : 0;
        const x = i * (barWidth + gap);
        const y = chartHeight - barHeight;
        const isHighest = value === maxValue && value > 0;

        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={4}
              fill={isHighest ? "#3182F6" : "#E5E8EB"}
            />
            <text
              x={x + barWidth / 2}
              y={chartHeight + 16}
              textAnchor="middle"
              fontSize={10}
              fill="#8B95A1"
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** 금액을 입력하지 않은 정비 기록은 0원으로 계산해요. */
function sumPrice(logs: { totalPrice?: number }[]) {
  return logs.reduce((sum, log) => sum + (log.totalPrice ?? 0), 0);
}

export function StatisticsPage() {
  const navigate = useNavigate();
  const logs = useSelectedCarLogs();
  const maintenanceLogs = useSelectedCarMaintenanceLogs();
  const { selectedCar } = useCars();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [recordKind, setRecordKind] = useState<RecordKindFilter>("all");

  const isSelectedYear = (log: { date: string }) =>
    new Date(log.date).getFullYear() === selectedYear;
  const yearFuelLogs =
    recordKind === "maintenance" ? [] : logs.filter(isSelectedYear);
  const yearMaintenanceLogs =
    recordKind === "fuel" ? [] : maintenanceLogs.filter(isSelectedYear);

  const fuelCost = sumPrice(yearFuelLogs);
  const maintenanceCost = sumPrice(yearMaintenanceLogs);
  // 전기차는 충전량(kWh), 그 외에는 주유량(L)을 합산해요.
  const isElectric = selectedCar?.fuelType === "electric";
  const action = isElectric ? "충전" : "주유";
  const totalYearAmount = yearFuelLogs.reduce(
    (sum, log) => sum + ((isElectric ? log.kWh : log.liters) ?? 0),
    0,
  );
  const recordCount = yearFuelLogs.length + yearMaintenanceLogs.length;

  const { costLabel, countLabel, recordLabel } = {
    all: { costLabel: "지출", countLabel: "기록", recordLabel: "기록" },
    fuel: {
      costLabel: `${action}비`,
      countLabel: action,
      recordLabel: `${action} 기록`,
    },
    maintenance: {
      costLabel: "정비비",
      countLabel: "정비",
      recordLabel: "정비 기록",
    },
  }[recordKind];

  const monthlyStats = MONTHS.map((m) => {
    const isInMonth = (log: { date: string }) =>
      new Date(log.date).getMonth() + 1 === m;
    const fuel = yearFuelLogs.filter(isInMonth);
    const maintenance = yearMaintenanceLogs.filter(isInMonth);
    return {
      month: m,
      cost: sumPrice(fuel) + sumPrice(maintenance),
      fuelCount: fuel.length,
      maintenanceCount: maintenance.length,
    };
  });
  const monthlyData = monthlyStats.map(({ cost }) => cost);

  const maxMonthlyValue = Math.max(...monthlyData, 1);

  const peakMonthIndex = monthlyData.indexOf(Math.max(...monthlyData));
  const peakMonthCost = monthlyData[peakMonthIndex];

  return (
    <div style={{ position: "relative", height: "100vh" }}>
      <main
        style={{
          backgroundColor: "#FFFFFF",
          padding: "24px 0",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Header */}
        <Top
          upperGap={0}
          lowerGap={0}
          title={
            <RecordFormTitle
              title="통계 보기"
              toggle={
                <RecordKindChips
                  value={recordKind}
                  onChange={setRecordKind}
                  fuelLabel={action}
                  compact
                />
              }
            />
          }
          subtitleBottom={
            selectedCar ? (
              <Top.SubtitleParagraph size={17}>
                {selectedCar.name}의 기록이에요
              </Top.SubtitleParagraph>
            ) : undefined
          }
        />

        {/* Year selector */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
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
        </div>

        {/* Summary cards */}
        <div style={{ padding: "0 20px" }}>
          <div
            style={{
              backgroundColor: "#F9FAFB",
              borderRadius: 16,
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontSize: 13, color: "#8B95A1" }}>
                  연간 총 {costLabel}
                </div>
                <div
                  style={{ fontSize: 24, fontWeight: 700, color: "#191F28" }}
                >
                  {(fuelCost + maintenanceCost).toLocaleString()}원
                </div>
                {fuelCost > 0 && maintenanceCost > 0 && (
                  <div style={{ fontSize: 13, color: "#4E5968" }}>
                    {action} {fuelCost.toLocaleString()}원 · 정비{" "}
                    {maintenanceCost.toLocaleString()}원
                  </div>
                )}
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  flexShrink: 0,
                  textAlign: "right",
                }}
              >
                <div style={{ fontSize: 13, color: "#8B95A1" }}>
                  {countLabel} 횟수
                </div>
                <div
                  style={{ fontSize: 24, fontWeight: 700, color: "#191F28" }}
                >
                  {recordCount}회
                </div>
              </div>
            </div>

            {totalYearAmount > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontSize: 13, color: "#8B95A1" }}>
                  총 {action}량
                </div>
                <div
                  style={{ fontSize: 20, fontWeight: 600, color: "#191F28" }}
                >
                  {totalYearAmount.toFixed(1)}
                  {isElectric ? "kWh" : "L"}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Monthly chart */}
        <div
          style={{
            padding: "0 20px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#191F28",
            }}
          >
            월별 {costLabel}
          </div>

          {recordCount === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "48px 0",
                color: "#8B95A1",
                fontSize: 15,
              }}
            >
              이 해의 {recordLabel}이 없어요
            </div>
          ) : (
            <>
              <div style={{ padding: "0 4px" }}>
                <MonthlyBarChart
                  data={monthlyData}
                  maxValue={maxMonthlyValue}
                />
              </div>

              {peakMonthCost > 0 && (
                <div
                  style={{
                    padding: "14px 16px",
                    backgroundColor: "#EFF6FF",
                    borderRadius: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 13, color: "#3182F6" }}>
                    지출이 가장 많은 달
                  </span>
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#3182F6",
                    }}
                  >
                    {peakMonthIndex + 1}월 · {peakMonthCost.toLocaleString()}원
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Monthly breakdown list */}
        {recordCount > 0 && (
          <div
            style={{
              padding: "0 20px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#191F28",
              }}
            >
              월별 상세
            </div>
            <div>
              {monthlyStats.map((stat) => {
                const { month, cost, fuelCount, maintenanceCount } = stat;
                if (fuelCount + maintenanceCount === 0) return null;
                const countParts = [
                  fuelCount > 0 ? `${action} ${fuelCount}회` : null,
                  maintenanceCount > 0 ? `정비 ${maintenanceCount}회` : null,
                ].filter(Boolean);
                return (
                  <div
                    key={month}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 0",
                      borderBottom: "1px solid #F2F4F6",
                    }}
                  >
                    <span style={{ fontSize: 15, color: "#4E5968" }}>
                      {month}월
                    </span>
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: "#191F28",
                        }}
                      >
                        {cost.toLocaleString()}원
                      </div>
                      <div style={{ fontSize: 12, color: "#8B95A1" }}>
                        {countParts.join(" · ")}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div style={{ padding: "0 20px" }}>
          <Button
            color="primary"
            variant="fill"
            style={{ width: "100%" }}
            onClick={() => {
              navigate("/");
            }}
          >
            홈 화면으로 돌아가기
          </Button>
        </div>
      </main>
      {ADS_ENABLED && (
        <footer>
          <BannerAdComponent />
        </footer>
      )}
    </div>
  );
}
