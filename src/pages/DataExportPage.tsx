import { File } from "@apps-in-toss/web-framework";
import { Button, Top } from "@toss/tds-mobile";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BannerAdComponent } from "../components/AdBanner";
import { ADS_ENABLED } from "../config";
import {
  useCars,
  useSelectedCarLogs,
  useSelectedCarMaintenanceLogs,
} from "../context/CarContext";
import { useToast } from "../hooks/useToast";

// 전기차는 충전량(kWh)과 kWh당 단가, 그 외에는 주유량(L)과 리터당 금액을 내보내요.
const CSV_HEADERS = {
  fuel: [
    "ID",
    "날짜",
    "주유소",
    "주유량(L)",
    "리터당금액(원)",
    "총금액(원)",
    "누적주행거리(km)",
    "연료잔량(%)",
  ],
  electric: [
    "ID",
    "날짜",
    "충전소",
    "충전량(kWh)",
    "kWh당금액(원)",
    "총금액(원)",
    "누적주행거리(km)",
    "배터리잔량(%)",
  ],
};

const MAINTENANCE_CSV_HEADERS = [
  "ID",
  "날짜",
  "정비항목",
  "정비장소",
  "누적주행거리(km)",
  "총금액(원)",
  "메모",
];

type CsvCell = string | number;

function toCsv(headers: string[], rows: CsvCell[][]): string {
  return [headers, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      resolve(dataUrl.split(",")[1]);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function handleSaveBase64Data({
  fileName,
  data,
  mimeType,
}: {
  fileName: string;
  data: string;
  mimeType: string;
}) {
  try {
    await File.saveBase64({
      data,
      fileName,
      mimeType,
    });
    return true;
  } catch (error) {
    console.error("데이터 저장에 실패했어요:", error);
    return false;
  }
}

export function DataExportPage() {
  const navigate = useNavigate();
  const { show } = useToast();
  const logs = useSelectedCarLogs();
  const { selectedCar } = useCars();
  const isElectric = selectedCar?.fuelType === "electric";
  const action = isElectric ? "충전" : "주유";
  // 화면에 보여준 파일 이름 그대로 저장되도록 시각은 진입 시점에 한 번만 정해요
  const [createdAt] = useState(() => new Date().toISOString());
  const fileName = `${action}기록_${createdAt}.csv`;
  const maintenanceLogs = useSelectedCarMaintenanceLogs();
  const maintenanceFileName = `정비기록_${createdAt}.csv`;
  const [exporting, setExporting] = useState<"fuel" | "maintenance" | null>(
    null,
  );

  async function saveCsv(
    kind: "fuel" | "maintenance",
    name: string,
    csv: string,
  ) {
    // 엑셀에서 한글이 깨지지 않도록 BOM 을 붙여요.
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    setExporting(kind);
    const isSuccess = await handleSaveBase64Data({
      fileName: name,
      data: await blobToBase64(blob),
      mimeType: "text/csv",
    });
    setExporting(null);

    if (isSuccess) {
      console.log(`${name} 파일을 내보냈어요`);
    } else {
      show({
        text: "데이터 내보내기에 실패했어요",
        duration: 2000,
      });
    }
  }

  function exportFuelLogs() {
    const rows = [...logs]
      .sort((a, b) => (a.id > b.id ? -1 : 1))
      .map((log) => [
        log.id,
        log.date,
        log.location ?? "",
        (isElectric ? log.kWh : log.liters) ?? "",
        (isElectric ? log.pricePerkWh : log.pricePerLiter) ?? "",
        log.totalPrice,
        log.odometer ?? "",
        log.fuelLevel ?? "",
      ]);
    return saveCsv(
      "fuel",
      fileName,
      toCsv(CSV_HEADERS[isElectric ? "electric" : "fuel"], rows),
    );
  }

  function exportMaintenanceLogs() {
    // 목록 화면과 같이 날짜 최신순, 같은 날짜면 나중에 입력한 기록부터 내보내요.
    const rows = [...maintenanceLogs]
      .sort((a, b) => {
        if (a.date !== b.date) return a.date > b.date ? -1 : 1;
        return Number(b.id) - Number(a.id);
      })
      .map((log) => [
        log.id,
        log.date,
        log.items.join(", "),
        log.location ?? "",
        log.odometer ?? "",
        log.totalPrice ?? "",
        log.memo ?? "",
      ]);
    return saveCsv(
      "maintenance",
      maintenanceFileName,
      toCsv(MAINTENANCE_CSV_HEADERS, rows),
    );
  }

  return (
    <>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          minHeight: "100vh",
        }}
      >
        <main
          style={{
            backgroundColor: "#FFFFFF",
            // 하단에 고정된 광고에 버튼이 가려지지 않도록 아래 여백을 둬요.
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
              <Top.TitleParagraph size={28}>데이터 내보내기</Top.TitleParagraph>
            }
            subtitleBottom={
              <Top.SubtitleParagraph size={17}>
                아래 정보를 확인하고 내보내기를 눌러주세요
              </Top.SubtitleParagraph>
            }
          />

          {/* 주유 / 충전 기록 */}
          <ExportSection
            label={
              selectedCar
                ? `${selectedCar.name}의 ${action} 기록`
                : `내보낼 ${action} 기록`
            }
            count={logs.length}
            fileName={fileName}
            buttonLabel={`${action} 기록 내보내기`}
            exporting={exporting === "fuel"}
            disabled={exporting !== null}
            onExport={exportFuelLogs}
          />

          {/* 정비 기록 */}
          <ExportSection
            label={
              selectedCar
                ? `${selectedCar.name}의 정비 기록`
                : "내보낼 정비 기록"
            }
            count={maintenanceLogs.length}
            fileName={maintenanceFileName}
            buttonLabel="정비 기록 내보내기"
            exporting={exporting === "maintenance"}
            disabled={exporting !== null}
            onExport={exportMaintenanceLogs}
          />

          <div style={{ padding: "0 20px" }}>
            <Button
              color="dark"
              variant="weak"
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
          <footer
            style={{
              width: "100%",
            }}
          >
            <BannerAdComponent />
          </footer>
        )}
      </div>
    </>
  );
}

/** 기록 종류 하나의 개수, 파일 이름, 내보내기 버튼을 묶어서 보여줘요. */
function ExportSection({
  label,
  count,
  fileName,
  buttonLabel,
  exporting,
  disabled,
  onExport,
}: {
  label: string;
  count: number;
  fileName: string;
  buttonLabel: string;
  exporting: boolean;
  /** 다른 기록을 내보내는 중이면 동시에 누르지 못하게 해요. */
  disabled: boolean;
  onExport: () => void;
}) {
  return (
    <section
      style={{
        padding: "0 20px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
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
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 13, color: "#8B95A1" }}>{label}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#191F28" }}>
            {count.toLocaleString()}개
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 13, color: "#8B95A1" }}>파일 이름</div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#191F28",
              wordBreak: "break-all",
            }}
          >
            {fileName}
          </div>
        </div>
      </div>
      <Button
        color="primary"
        variant="fill"
        style={{ width: "100%" }}
        disabled={count === 0 || (disabled && !exporting)}
        loading={exporting}
        onClick={onExport}
      >
        {count === 0 ? "내보낼 기록이 없어요" : buttonLabel}
      </Button>
    </section>
  );
}
