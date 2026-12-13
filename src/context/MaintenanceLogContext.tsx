import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { MaintenanceLog } from "../types/maintenanceLog";
import {
  addMaintenanceLog,
  addMaintenanceLogs,
  clearMaintenanceLogs,
  getMaintenanceLogs,
  linkUnassignedMaintenanceLogs,
  removeMaintenanceLog,
  removeMaintenanceLogsOfCar,
  updateMaintenanceLog,
} from "../storage";

interface MaintenanceLogState {
  logs: MaintenanceLog[];
  /** Storage 에서 최초 로드가 끝났는지 여부. */
  loaded: boolean;
  addLog: (log: MaintenanceLog) => Promise<void>;
  /** 여러 기록을 한 번에 추가해요(sandbox 샘플 데이터 입력용). */
  addLogs: (logs: MaintenanceLog[]) => Promise<void>;
  updateLog: (log: MaintenanceLog) => Promise<void>;
  removeLog: (id: string) => Promise<void>;
  /** 정비 기록을 모두 지워요(sandbox 전용 테스트 기능). */
  clearLogs: () => Promise<void>;
  /** 차가 지정되지 않은 기록을 모두 carId 차에 연결해요(첫 차 등록 시). */
  linkUnassignedLogs: (carId: string) => Promise<void>;
  /** carId 차의 기록을 모두 지워요(차 삭제 시). 기본 차면 차가 지정되지 않은 기록도 지워요. */
  removeCarLogs: (carId: string, isDefaultCar: boolean) => Promise<void>;
}

const MaintenanceLogContext = createContext<MaintenanceLogState | null>(null);

export function MaintenanceLogProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    setLogs(await getMaintenanceLogs());
    setLoaded(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addLog = useCallback(
    async (log: MaintenanceLog) => {
      await addMaintenanceLog(log);
      await reload();
    },
    [reload],
  );

  const addLogs = useCallback(
    async (newLogs: MaintenanceLog[]) => {
      await addMaintenanceLogs(newLogs);
      await reload();
    },
    [reload],
  );

  const updateLog = useCallback(
    async (log: MaintenanceLog) => {
      await updateMaintenanceLog(log);
      await reload();
    },
    [reload],
  );

  const removeLog = useCallback(
    async (id: string) => {
      await removeMaintenanceLog(id);
      await reload();
    },
    [reload],
  );

  const clearLogs = useCallback(async () => {
    await clearMaintenanceLogs();
    await reload();
  }, [reload]);

  const linkUnassignedLogs = useCallback(
    async (carId: string) => {
      const linked = await linkUnassignedMaintenanceLogs(carId);
      if (linked > 0) await reload();
    },
    [reload],
  );

  const removeCarLogs = useCallback(
    async (carId: string, isDefaultCar: boolean) => {
      await removeMaintenanceLogsOfCar(carId, isDefaultCar);
      await reload();
    },
    [reload],
  );

  return (
    <MaintenanceLogContext.Provider
      value={{
        logs,
        loaded,
        addLog,
        addLogs,
        updateLog,
        removeLog,
        clearLogs,
        linkUnassignedLogs,
        removeCarLogs,
      }}
    >
      {children}
    </MaintenanceLogContext.Provider>
  );
}

export function useMaintenanceLogs() {
  const ctx = useContext(MaintenanceLogContext);
  if (!ctx) throw new Error("MaintenanceLogProvider가 필요합니다.");
  return ctx;
}
