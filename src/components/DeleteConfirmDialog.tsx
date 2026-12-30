import { ConfirmDialog } from "@toss/tds-mobile";

export default function DeleteConfirmDialog({
  open,
  setOpen,
  onConfirm,
  recordName = "주유 기록",
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  onConfirm: () => void;
  /** 삭제할 기록 이름이에요. 예: "정비 기록" */
  recordName?: string;
}) {
  return (
    <>
      <ConfirmDialog
        open={open}
        title={
          <ConfirmDialog.Title>{`${recordName} 삭제`}</ConfirmDialog.Title>
        }
        description={
          <ConfirmDialog.Description>
            {`정말 이 ${recordName}을 삭제할까요?`}
          </ConfirmDialog.Description>
        }
        cancelButton={
          <ConfirmDialog.CancelButton onClick={() => setOpen(false)}>
            취소
          </ConfirmDialog.CancelButton>
        }
        confirmButton={
          <ConfirmDialog.ConfirmButton
            color="danger"
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
          >
            삭제
          </ConfirmDialog.ConfirmButton>
        }
        onClose={() => setOpen(false)}
      />
    </>
  );
}
