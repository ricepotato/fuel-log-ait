import { ConfirmDialog } from "@toss/tds-mobile";
import { formatKoreanDate, type DateGap } from "../utils/dateGap";

interface Props {
  open: boolean;
  date: string;
  gap: DateGap | null;
  onClose: () => void;
  onConfirm: () => void;
}

/** 날짜가 기존 기록과 크게 차이날 때 저장하기 전에 한 번 더 확인해요. */
export default function DateGapConfirmDialog({
  open,
  date,
  gap,
  onClose,
  onConfirm,
}: Props) {
  const baseText =
    gap == null
      ? ""
      : gap.base === "log"
        ? `최근 기록(${formatKoreanDate(gap.baseDate)})과`
        : "오늘과";

  return (
    <ConfirmDialog
      open={open}
      title={
        <ConfirmDialog.Title>
          {`${formatKoreanDate(date)}이 맞나요?`}
        </ConfirmDialog.Title>
      }
      description={
        <ConfirmDialog.Description>
          {`${baseText} ${gap?.days.toLocaleString() ?? 0}일 차이 나요. 날짜를 확인해 주세요.`}
        </ConfirmDialog.Description>
      }
      cancelButton={
        <ConfirmDialog.CancelButton onClick={onClose}>
          날짜 수정하기
        </ConfirmDialog.CancelButton>
      }
      confirmButton={
        <ConfirmDialog.ConfirmButton onClick={onConfirm}>
          저장하기
        </ConfirmDialog.ConfirmButton>
      }
      onClose={onClose}
    />
  );
}
