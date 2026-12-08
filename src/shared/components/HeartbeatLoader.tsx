/** Màn chờ toàn trang: đường nhịp tim chạy lặp lại (cùng hình với icon trong logo). */
const HEARTBEAT_PATH = 'M4 32H42L50 22L60 32L70 6L82 54L91 32L102 26L110 32H146';

export function HeartbeatLoader() {
  return (
    <div role="status" className="grid min-h-screen content-center justify-items-center gap-5 px-6 text-center">
      <svg
        aria-hidden="true"
        width="150"
        height="60"
        viewBox="0 0 150 60"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Đường nền mờ, và đường navy chạy đè lên trên. */}
        <path d={HEARTBEAT_PATH} className="stroke-tint-border" />
        <path d={HEARTBEAT_PATH} pathLength="100" className="heartbeat-trace stroke-navy" />
      </svg>
      <p className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        Hệ thống đang khởi động
      </p>
    </div>
  );
}
