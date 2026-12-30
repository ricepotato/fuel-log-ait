import type { MaintenanceLog } from "../types/maintenanceLog";

/**
 * 설정의 "[SANDBOX] 임의의 정비 데이터 입력" 에서 넣는 샘플 정비 기록이에요.
 * 주행거리는 샘플 주유 기록(2026년, 12,000~25,700km)과 어울리게 맞췄어요.
 * 내보내기 테스트용으로 항목 여러 개, 직접 입력한 항목, 빈 값, 쉼표·따옴표·줄바꿈이 든 메모를 섞었어요.
 * 자유롭게 수정·추가해도 돼요. id 는 입력할 때 자동으로 만들어요.
 */
export const SAMPLE_MAINTENANCE_LOGS: Omit<MaintenanceLog, "id">[] = [
  {
    date: "2026-01-20",
    items: ["와이퍼"],
    location: "셀프 교체",
    odometer: 13100,
    totalPrice: 18000,
  },
  {
    date: "2026-03-08",
    items: ["엔진오일", "오일필터", "에어필터"],
    location: "스피드메이트 강남점",
    odometer: 15020,
    totalPrice: 98000,
    memo: "다음 엔진오일 교체는 25,000km",
  },
  {
    date: "2026-04-15",
    items: ["에어컨필터"],
    location: "블루핸즈 서초점",
    odometer: 16480,
    totalPrice: 25000,
  },
  {
    date: "2026-05-27",
    items: ["타이어 위치 교환", "휠 얼라인먼트"],
    location: "타이어뱅크 분당점",
    odometer: 17950,
    totalPrice: 60000,
    memo: '앞 타이어 마모 "조금" 있음,\n다음엔 교체 검토',
  },
  {
    date: "2026-07-02",
    items: ["자동차 정기검사"],
    location: "한국교통안전공단 서울검사소",
    odometer: 19300,
    totalPrice: 35000,
  },
  {
    date: "2026-08-19",
    items: ["배터리"],
    location: "출장 교체",
    odometer: 20870,
    totalPrice: 140000,
  },
  {
    date: "2026-09-10",
    items: ["브레이크 패드", "브레이크 오일"],
    location: "스피드메이트 강남점",
    odometer: 21900,
    totalPrice: 185000,
  },
  {
    date: "2026-10-05",
    items: ["언더코팅"],
    odometer: 22950,
  },
  {
    date: "2026-11-21",
    items: ["냉각수(부동액)", "워셔액"],
    location: "블루핸즈 서초점",
    odometer: 24400,
    totalPrice: 45000,
    memo: "겨울 대비 점검",
  },
  {
    date: "2026-12-10",
    items: ["엔진오일", "오일필터"],
    location: "스피드메이트 강남점",
    odometer: 25300,
    totalPrice: 82000,
  },
];
