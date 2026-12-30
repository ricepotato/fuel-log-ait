import { useNavigate } from "react-router-dom";

/**
 * 차를 등록하지 않았을 때 기록 추가 화면 제목 아래에 보여주는 안내예요.
 * 주유/정비 화면을 오갈 때 헤더 높이가 같도록 두 화면 모두 한 줄 안내를 둬요.
 */
export function CarRegisterHint({ message }: { message: string }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate("/cars")}
      style={{
        padding: 0,
        border: "none",
        background: "none",
        fontSize: 14,
        color: "#8B95A1",
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      {message}{" "}
      <span style={{ color: "#3182F6", fontWeight: 600 }}>
        내 차 등록하기 ›
      </span>
    </button>
  );
}
