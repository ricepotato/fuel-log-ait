import { Button, TextArea, TextField, Top } from "@toss/tds-mobile";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DatepickerButton } from "../components/DatepickerButton";
import { CarRegisterHint } from "../components/CarRegisterHint";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog";
import {
  RecordFormTitle,
  RecordTypeToggle,
} from "../components/RecordTypeToggle";
import {
  useCars,
  useSelectedCarLogs,
  useSelectedCarMaintenanceLogs,
} from "../context/CarContext";
import { useMaintenanceLogs } from "../context/MaintenanceLogContext";
import { useToast } from "../hooks/useToast";
import {
  MAINTENANCE_ITEM_PRESETS,
  type MaintenanceLog,
} from "../types/maintenanceLog";
import { toLocalDateString } from "../utils/dateGap";

function toNumberString(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  return digits ? Number(digits).toLocaleString() : "";
}

function parseNumber(value: string): number {
  return parseFloat(value.replace(/,/g, ""));
}

// 검색은 띄어쓰기와 대소문자를 무시해요. "브레이크패드" 로도 "브레이크 패드" 를 찾아요.
function normalize(value: string): string {
  return value.replace(/\s+/g, "").toLowerCase();
}

interface Props {
  initialData?: MaintenanceLog;
}

export function MaintenanceLogForm({ initialData }: Props) {
  const navigate = useNavigate();
  const { show } = useToast();
  const {
    logs: maintenanceLogs,
    addLog,
    updateLog,
    removeLog,
  } = useMaintenanceLogs();
  const fuelLogs = useSelectedCarLogs();
  const carMaintenanceLogs = useSelectedCarMaintenanceLogs();
  const { cars, selectedCar } = useCars();
  const isElectric = selectedCar?.fuelType === "electric";
  const today = toLocalDateString(new Date());

  const [date, setDate] = useState(initialData?.date ?? today);
  const [items, setItems] = useState<string[]>(initialData?.items ?? []);
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [odometer, setOdometer] = useState(
    initialData?.odometer?.toLocaleString() ?? "",
  );
  const [totalPrice, setTotalPrice] = useState(
    initialData?.totalPrice?.toLocaleString() ?? "",
  );
  const [memo, setMemo] = useState(initialData?.memo ?? "");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const itemFieldRef = useRef<HTMLDivElement>(null);

  // 직접 입력했던 항목도 다음부터 검색 목록에 나오게 해요.
  const allItems = useMemo(() => {
    const custom = maintenanceLogs
      .flatMap((log) => log.items)
      .filter((item) => !MAINTENANCE_ITEM_PRESETS.includes(item));
    return [...MAINTENANCE_ITEM_PRESETS, ...new Set(custom)];
  }, [maintenanceLogs]);

  const trimmedQuery = query.trim();
  const suggestions = useMemo(() => {
    const q = normalize(trimmedQuery);
    return allItems.filter(
      (item) => !items.includes(item) && normalize(item).includes(q),
    );
  }, [allItems, items, trimmedQuery]);
  // 검색어와 똑같은 항목이 없으면 직접 입력한 이름으로 추가할 수 있어요.
  const canAddCustom =
    trimmedQuery !== "" &&
    !allItems.some((item) => normalize(item) === normalize(trimmedQuery)) &&
    !items.some((item) => normalize(item) === normalize(trimmedQuery));

  // 주유 기록과 정비 기록 중 가장 최근 주행거리를 힌트로 보여줘요. 수정 중인 기록은 빼요.
  const lastOdometer = useMemo(() => {
    const recent = [...fuelLogs, ...carMaintenanceLogs]
      .filter((log) => log.odometer != null && log.id !== initialData?.id)
      .sort((a, b) => (a.date > b.date ? -1 : 1))[0];
    return recent?.odometer ?? null;
  }, [fuelLogs, carMaintenanceLogs, initialData?.id]);

  useEffect(() => {
    if (!showSuggestions) return;
    const handle = (e: MouseEvent) => {
      if (!itemFieldRef.current?.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [showSuggestions]);

  const addItem = (item: string) => {
    const name = item.trim();
    if (!name) return;
    setItems((prev) =>
      prev.some((it) => normalize(it) === normalize(name))
        ? prev
        : [...prev, name],
    );
    setQuery("");
    // 고른 뒤에는 목록을 닫아 아래 칩과 입력칸이 가려지지 않게 해요.
    setShowSuggestions(false);
  };

  const removeItem = (item: string) => {
    setItems((prev) => prev.filter((it) => it !== item));
  };

  const isValid = Boolean(date && items.length > 0);

  const handleDelete = async () => {
    if (!initialData) return;
    await removeLog(initialData.id);
    show({ text: "정비 기록이 삭제됐어요", duration: 2000 });
    navigate("/", { replace: true });
  };

  const handleSave = async () => {
    const log: MaintenanceLog = {
      id: initialData?.id ?? Date.now().toString(),
      date,
      items,
      location: location.trim() || undefined,
      odometer: odometer ? parseNumber(odometer) : undefined,
      totalPrice: totalPrice ? parseNumber(totalPrice) : undefined,
      memo: memo.trim() || undefined,
      // 수정할 때는 원래 차를 유지하고, 새 기록은 선택한 차에 넣어요.
      carId: initialData ? initialData.carId : selectedCar?.id,
    };
    if (initialData) {
      await updateLog(log);
      show({ text: "정비 기록이 저장됐어요", duration: 2000 });
      navigate(-1);
      return;
    }
    await addLog(log);
    show({ text: "정비 기록이 저장됐어요", duration: 2000 });
    navigate("/", { replace: true });
  };

  const hasDropdown =
    showSuggestions && (suggestions.length > 0 || canAddCustom);

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "white",
        padding: "24px 0px",
      }}
    >
      <Top
        upperGap={0}
        lowerGap={0}
        title={
          <RecordFormTitle
            title={initialData ? "정비 기록 수정" : "정비 기록 추가"}
            toggle={
              // 새 기록을 추가할 때만 주유/정비 화면을 바꿀 수 있어요.
              initialData ? undefined : (
                <RecordTypeToggle
                  value="maintenance"
                  fuelLabel={isElectric ? "충전" : "주유"}
                />
              )
            }
          />
        }
        subtitleBottom={
          // 주유 기록 화면과 헤더 높이를 맞춰, 화면을 바꿀 때 입력칸이 움직이지 않게 해요.
          !initialData && cars.length === 0 ? (
            <CarRegisterHint message="🔧 여러 대를 관리하시나요?" />
          ) : undefined
        }
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div>
          {/* 날짜 */}
          <TextField
            variant="line"
            label="날짜"
            labelOption="sustain"
            placeholder="YYYY-MM-DD"
            value={date}
            style={{ width: "100%" }}
            right={<DatepickerButton value={date} onChange={setDate} />}
            required
          />

          {/* 정비 항목 (검색 + 직접 입력, 여러 개 선택) */}
          <div ref={itemFieldRef} style={{ position: "relative" }}>
            <TextField.Clearable
              variant="line"
              label="정비 항목"
              labelOption="sustain"
              placeholder={
                items.length > 0
                  ? "항목 더 추가하기"
                  : "엔진오일, 에어컨필터 등 검색 (필수)"
              }
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onClick={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                // 한글 조합 중 Enter 는 조합 확정이라 무시해요.
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                if (!trimmedQuery) return;
                const exact = allItems.find(
                  (item) => normalize(item) === normalize(trimmedQuery),
                );
                addItem(exact ?? trimmedQuery);
              }}
              onClear={() => setQuery("")}
              required
            />
            {hasDropdown && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  maxHeight: 264,
                  overflowY: "auto",
                  backgroundColor: "white",
                  borderRadius: 12,
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.12)",
                  zIndex: 200,
                }}
              >
                {suggestions.map((item, i) => (
                  <SuggestionButton
                    key={item}
                    first={i === 0}
                    onSelect={() => addItem(item)}
                  >
                    {item}
                  </SuggestionButton>
                ))}
                {/* 비슷한 항목이 있으면 먼저 보여주고, 직접 입력은 맨 아래에 둬요. */}
                {canAddCustom && (
                  <SuggestionButton
                    first={suggestions.length === 0}
                    onSelect={() => addItem(trimmedQuery)}
                  >
                    <span style={{ color: "#3182F6", fontWeight: 600 }}>
                      '{trimmedQuery}' 직접 입력
                    </span>
                  </SuggestionButton>
                )}
              </div>
            )}
          </div>

          {/* 선택한 정비 항목 */}
          {items.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                padding: "4px 24px 12px",
              }}
            >
              {items.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-label={`${item} 삭제`}
                  onClick={() => removeItem(item)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 10px 6px 12px",
                    borderRadius: 16,
                    border: "1.5px solid #3182F6",
                    backgroundColor: "#EBF3FF",
                    color: "#3182F6",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {item}
                  <span aria-hidden style={{ fontSize: 14, lineHeight: 1 }}>
                    ×
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* 정비 장소 */}
          <TextField.Clearable
            variant="line"
            label="정비 장소"
            labelOption="sustain"
            placeholder="정비소 이름 입력 (선택)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onClear={() => setLocation("")}
            required={false}
          />

          {/* 누적 주행거리 */}
          <TextField
            variant="line"
            inputMode="numeric"
            label="누적 주행거리"
            labelOption="sustain"
            placeholder={
              lastOdometer != null
                ? `${lastOdometer.toLocaleString()} (선택)`
                : "0 (선택)"
            }
            suffix="km"
            value={odometer}
            onChange={(e) => setOdometer(toNumberString(e.target.value))}
            required={false}
          />

          {/* 총 금액 */}
          <TextField.Clearable
            variant="line"
            inputMode="numeric"
            label="총 금액"
            labelOption="sustain"
            placeholder="0 (선택)"
            suffix="원"
            value={totalPrice}
            onChange={(e) => setTotalPrice(toNumberString(e.target.value))}
            onClear={() => setTotalPrice("")}
            required={false}
          />

          {/* 메모 */}
          <TextArea
            variant="line"
            label="메모"
            labelOption="sustain"
            placeholder="교체 부품, 다음 정비 예정 등 (선택)"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            minHeight={96}
          />
        </div>

        <section
          style={{
            padding: "0 24px 48px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <Button
            color="primary"
            variant="fill"
            style={{ width: "100%" }}
            onClick={handleSave}
            disabled={!isValid}
          >
            저장하기
          </Button>
          {initialData && (
            <Button
              color="danger"
              variant="weak"
              style={{ width: "100%" }}
              onClick={() => setShowDeleteConfirm(true)}
            >
              기록 삭제하기
            </Button>
          )}
          <DeleteConfirmDialog
            open={showDeleteConfirm}
            setOpen={setShowDeleteConfirm}
            onConfirm={handleDelete}
            recordName="정비 기록"
          />
        </section>
      </div>
    </main>
  );
}

function SuggestionButton({
  first,
  onSelect,
  children,
}: {
  first: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      // 입력창 포커스를 유지한 채로 항목을 골라요.
      onMouseDown={(e) => {
        e.preventDefault();
        onSelect();
      }}
      style={{
        display: "flex",
        width: "100%",
        padding: "14px 20px",
        background: "none",
        border: "none",
        borderTop: first ? "none" : "1px solid #F2F4F6",
        textAlign: "left",
        fontSize: 15,
        color: "#191F28",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}
