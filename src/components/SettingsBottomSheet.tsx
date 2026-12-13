import { Environment } from "@apps-in-toss/web-framework";
import { BottomSheet, ConfirmDialog, ListRow } from "@toss/tds-mobile";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFuelLogs } from "../context/FuelLogContext";
import { useMaintenanceLogs } from "../context/MaintenanceLogContext";
import { useToast } from "../hooks/useToast";
import { SAMPLE_FUEL_LOGS } from "../sandbox/sampleFuelLogs";
import { SAMPLE_MAINTENANCE_LOGS } from "../sandbox/sampleMaintenanceLogs";
import { useCars } from "../context/CarContext";

export default function SettingsBottomSheet({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const { show } = useToast();
  const { clearLogs, addLogs } = useFuelLogs();
  const { addLogs: addMaintenanceLogs, clearLogs: clearMaintenanceLogs } =
    useMaintenanceLogs();
  const { selectedCar } = useCars();
  const [openDataDeleteDialog, setOpenDataDeleteDialog] = useState(false);
  const navigate = useNavigate();

  async function confirmDeleteAllData() {
    // 주유 기록과 정비 기록을 모두 지워요. 차 정보는 남겨요.
    await clearLogs();
    await clearMaintenanceLogs();
    setOpenDataDeleteDialog(false);
    setOpen(false);
    show({ text: "로컬 데이터를 모두 삭제했어요", duration: 2000 });
  }

  async function insertSampleData() {
    const baseId = Date.now();
    await addLogs(
      SAMPLE_FUEL_LOGS.map((log, index) => ({
        ...log,
        id: (baseId + index).toString(),
        carId: selectedCar?.id,
      })),
    );
    setOpen(false);
    show({
      text: `샘플 주유 데이터 ${SAMPLE_FUEL_LOGS.length}개를 입력했어요`,
      duration: 2000,
    });
  }

  async function insertSampleMaintenanceData() {
    const baseId = Date.now();
    await addMaintenanceLogs(
      SAMPLE_MAINTENANCE_LOGS.map((log, index) => ({
        ...log,
        id: (baseId + index).toString(),
        carId: selectedCar?.id,
      })),
    );
    setOpen(false);
    show({
      text: `샘플 정비 데이터 ${SAMPLE_MAINTENANCE_LOGS.length}개를 입력했어요`,
      duration: 2000,
    });
  }

  return (
    <>
      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        header={<BottomSheet.Header>설정</BottomSheet.Header>}
      >
        <div style={{ paddingBottom: 24 }}>
          <ListRow
            contents={<ListRow.Texts type="1RowTypeA" top="내 차 관리" />}
            onClick={() => {
              setOpen(false);
              navigate("/cars");
            }}
          />
          <ListRow
            contents={<ListRow.Texts type="1RowTypeA" top="통계 보기" />}
            onClick={() => {
              setOpen(false);
              navigate("/statistics");
            }}
          />
          <ListRow
            contents={<ListRow.Texts type="1RowTypeA" top="데이터 내보내기" />}
            onClick={() => {
              setOpen(false);
              navigate("/export");
            }}
          />
          {Environment.environment === "sandbox" ? (
            <>
              <ListRow
                contents={
                  <ListRow.Texts
                    type="1RowTypeA"
                    top="[SANDBOX] 전체 데이터 삭제"
                  />
                }
                onClick={() => setOpenDataDeleteDialog(true)}
              />
              <ListRow
                contents={
                  <ListRow.Texts
                    type="1RowTypeA"
                    top="[SANDBOX] 임의의 주유 데이터 입력"
                  />
                }
                onClick={insertSampleData}
              />
              <ListRow
                contents={
                  <ListRow.Texts
                    type="1RowTypeA"
                    top="[SANDBOX] 임의의 정비 데이터 입력"
                  />
                }
                onClick={insertSampleMaintenanceData}
              />
              <ListRow
                contents={
                  <ListRow.Texts
                    type="1RowTypeA"
                    top="[SANDBOX] 임의의 전기차 영수증 데이터 입력"
                  />
                }
                onClick={() => {
                  navigate("/fuel/new", {
                    replace: true,
                    state: {
                      receipt: {
                        date: "2023-02-26",
                        location: "서울대학교",
                        //kWh: 19.47,
                        pricePerkWh: 170,
                        totalPrice: 3309,
                      },
                    },
                  });
                }}
              />
              <ListRow
                contents={
                  <ListRow.Texts
                    type="1RowTypeA"
                    top="[SANDBOX] 임의의 전기차 실패 영수증 데이터 입력"
                  />
                }
                onClick={() => {
                  navigate("/fuel/new", {
                    replace: true,
                    state: {
                      receipt: {
                        date: null,
                        location: null,
                        kWh: null,
                        pricePerkWh: null,
                        totalPrice: 0,
                      },
                    },
                  });
                }}
              />
            </>
          ) : null}
        </div>
      </BottomSheet>
      <DeleteAllDataConfirmDialog
        open={openDataDeleteDialog}
        setOpen={setOpenDataDeleteDialog}
        onConfirm={confirmDeleteAllData}
      />
    </>
  );
}

function DeleteAllDataConfirmDialog({
  open,
  setOpen,
  onConfirm,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmDialog
      open={open}
      title={<ConfirmDialog.Title>{"데이터 삭제하기"}</ConfirmDialog.Title>}
      description={
        <ConfirmDialog.Description>
          {"현재 기기에 저장된 데이터를 모두 삭제할게요."}
        </ConfirmDialog.Description>
      }
      cancelButton={
        <ConfirmDialog.CancelButton onClick={() => setOpen(false)}>
          아니오
        </ConfirmDialog.CancelButton>
      }
      confirmButton={
        <ConfirmDialog.ConfirmButton color="danger" onClick={onConfirm}>
          예
        </ConfirmDialog.ConfirmButton>
      }
      onClose={() => setOpen(false)}
    />
  );
}
