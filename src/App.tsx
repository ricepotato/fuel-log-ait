import { partner, tdsEvent } from "@apps-in-toss/web-framework";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import "./App.css";
import { FuelLogForm } from "./pages/FuelLogForm";
import { FuelLogInsight } from "./pages/FuelLogInsight";
import { FuelLogList } from "./pages/FuelLogList";
import { MaintenanceLogForm } from "./pages/MaintenanceLogForm";
import { ReceiptLoadingPage } from "./pages/ReceiptLoadingPage";
import { useFuelLogs } from "./context/FuelLogContext";
import { useMaintenanceLogs } from "./context/MaintenanceLogContext";
import SettingsBottomSheet from "./components/SettingsBottomSheet";
import { ScrollToTop } from "./components/ScrollToTop";
import { StatisticsPage } from "./pages/StatisticsPage";
import { DataExportPage } from "./pages/DataExportPage";
import { CarListPage } from "./pages/CarListPage";
import { CarFormPage } from "./pages/CarFormPage";
import { useCars } from "./context/CarContext";
import { TossAds } from "@apps-in-toss/web-framework";
import { ADS_ENABLED } from "./config";

function EditFuelLogRoute() {
  const { id } = useParams<{ id: string }>();
  const { logs, loaded } = useFuelLogs();
  const { loaded: carsLoaded } = useCars();

  // 폼은 차의 연료 종류로 입력 항목을 정해서 차 목록까지 읽은 뒤에 그려요.
  if (!loaded || !carsLoaded) return null;
  const log = logs.find((item) => item.id === id);
  if (log == null) return <Navigate to="/" replace />;
  return <FuelLogForm initialData={log} />;
}

/** 예전 주유 기록 주소(/edit/:id, /insight/:id)를 /fuel/:id 아래 주소로 옮겨요. */
function LegacyFuelLogRedirect({ to }: { to: (id: string) => string }) {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={id ? to(id) : "/"} replace />;
}

function AddFuelLogRoute() {
  const { loaded } = useCars();
  if (!loaded) return null;
  return <FuelLogForm />;
}

function AddMaintenanceLogRoute() {
  const { loaded } = useCars();
  const { loaded: maintenanceLoaded } = useMaintenanceLogs();
  if (!loaded || !maintenanceLoaded) return null;
  return <MaintenanceLogForm />;
}

function EditMaintenanceLogRoute() {
  const { id } = useParams<{ id: string }>();
  const { logs, loaded } = useMaintenanceLogs();
  const { loaded: carsLoaded } = useCars();

  if (!loaded || !carsLoaded) return null;
  const log = logs.find((item) => item.id === id);
  if (log == null) return <Navigate to="/" replace />;
  return <MaintenanceLogForm initialData={log} />;
}

function EditCarRoute() {
  const { id } = useParams<{ id: string }>();
  const { cars, loaded } = useCars();

  if (!loaded) return null;
  const car = cars.find((item) => item.id === id);
  if (car == null) return <Navigate to="/cars" replace />;
  return <CarFormPage initialData={car} />;
}

function App() {
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // 광고를 끈 빌드에서는 광고 SDK 를 초기화하지 않아요.
    if (!ADS_ENABLED) return;
    if (TossAds.initialize.isSupported()) {
      TossAds.initialize({
        callbacks: {
          onInitialized: () => console.log("SDK 준비 완료"),
        },
      });
    }
  }, []);

  useEffect(() => {
    partner.addAccessoryButton({
      id: "setting",
      title: "설정",
      icon: {
        name: "icon-setting-mono",
      },
    });

    const cleanup = tdsEvent.addEventListener("navigationAccessoryEvent", {
      onEvent: ({ id }) => {
        if (id === "setting") {
          setShowSettings(true);
        }
      },
    });

    return cleanup;
  }, []);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<FuelLogList />} />
        <Route path="/fuel/new" element={<AddFuelLogRoute />} />
        <Route path="/fuel/:id" element={<EditFuelLogRoute />} />
        <Route path="/fuel/:id/insight" element={<FuelLogInsight />} />
        <Route path="/maintenance/new" element={<AddMaintenanceLogRoute />} />
        <Route path="/maintenance/:id" element={<EditMaintenanceLogRoute />} />
        <Route path="/statistics" element={<StatisticsPage />} />
        <Route path="/export" element={<DataExportPage />} />
        <Route path="/cars" element={<CarListPage />} />
        <Route path="/cars/new" element={<CarFormPage />} />
        <Route path="/cars/:id" element={<EditCarRoute />} />
        <Route path="/receipt-loading" element={<ReceiptLoadingPage />} />
        {/* 예전 주소로 들어와도 바뀐 주소의 화면을 보여줘요. */}
        <Route path="/add" element={<Navigate to="/fuel/new" replace />} />
        <Route
          path="/edit/:id"
          element={<LegacyFuelLogRedirect to={(id) => `/fuel/${id}`} />}
        />
        <Route
          path="/insight/:id"
          element={<LegacyFuelLogRedirect to={(id) => `/fuel/${id}/insight`} />}
        />
      </Routes>
      <SettingsBottomSheet open={showSettings} setOpen={setShowSettings} />
    </>
  );
}

export default App;
