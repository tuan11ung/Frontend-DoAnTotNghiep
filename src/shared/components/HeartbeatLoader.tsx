/** Màn chờ toàn trang: đường nhịp tim chạy lặp lại (cùng hình với icon trong logo). */
const HEARTBEAT_PATH = 'M4 32H42L50 22L60 32L70 6L82 54L91 32L102 26L110 32H146';

export function HeartbeatLoader() {
  return (
    <div role="status" className="grid min-h-screen content-center justify-items-center gap-5 px-6 text-center">
      {/* Đường nhịp tim màu đỏ (danger), không có khung. */}
      <svg
        aria-hidden="true"
        width="300"
        height="120"
        viewBox="0 0 150 60"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Đường nền mờ, và đường đỏ chạy đè lên trên. */}
        <path d={HEARTBEAT_PATH} className="stroke-danger/20" />
        <path d={HEARTBEAT_PATH} pathLength="100" className="heartbeat-trace stroke-danger" />
      </svg>
      <p className="text-4xl leading-none font-extrabold tracking-tight text-navy sm:text-5xl">
        Med<span className="text-danger">Connect</span>
      </p>
      <p className="text-base font-semibold text-ink-muted sm:text-lg">Hệ thống đang khởi động</p>
    </div>
  );
}
