/** Một đoạn của nội dung thông báo; đoạn quan trọng sẽ được hiển thị nổi bật. */
export interface MessagePart {
  text: string;
  highlight: boolean;
}

/**
 * Mỗi mẫu có 2 nhóm: nhóm 1 là phần dẫn (không làm nổi bật), nhóm 2 là thông tin quan trọng.
 * Các mẫu bám theo câu chữ backend tạo ra (NotificationServiceImpl, ReceptionServiceImpl).
 * Không dùng \b vì trong JavaScript nó không coi "đ" là ký tự chữ.
 */
const HIGHLIGHT_PATTERNS: RegExp[] = [
  // Địa điểm: "Vui lòng đến Phòng xét nghiệm 01 – Tầng 2 - Khu xét nghiệm."
  /((?:^|\s)(?:đến|về|tại)\s+)(Phòng[^.]*[^.\s])/i,
  // Lịch được phân: "đã được phân vào Nhi khoa, Phòng 204 tại Bệnh viện A."
  /(đã được phân vào\s+)([^.]*?)(?=\s+tại\s)/i,
  // Lịch đổi chuyên khoa: "đã được chuyển sang chuyên khoa Da liễu."
  /(chuyển sang chuyên khoa\s+)([^.]*[^.\s])/i,
  // Thời gian khám: "Ngày khám: 12/12/2026, khung giờ 08:30–09:00."
  /(Ngày khám:\s*)([^.]*[^.\s])/i,
  // Dịch vụ được chỉ định: "Bạn được chỉ định Chụp X-quang ngực. Vui lòng thanh toán…"
  /(chỉ định\s+)([^.]*[^.\s])(?=\.)/i,
  // Kết quả dịch vụ: "Kết quả Chụp X-quang ngực đã sẵn sàng."
  /^(Kết quả\s+)(.+?)(?=\s+đã sẵn sàng)/i,
];

interface HighlightRange {
  start: number;
  end: number;
}

/** Tìm vị trí của phần quan trọng mà mỗi mẫu khớp được trong nội dung. */
function findHighlightRanges(message: string): HighlightRange[] {
  const ranges: HighlightRange[] = [];
  for (const pattern of HIGHLIGHT_PATTERNS) {
    const match = pattern.exec(message);
    if (match === null) {
      continue;
    }
    const start = match.index + match[1].length;
    ranges.push({ start, end: start + match[2].length });
  }
  ranges.sort((left, right) => left.start - right.start);
  return ranges;
}

/**
 * Tách nội dung thành các đoạn thường và đoạn nổi bật.
 * Không có phần quan trọng nào thì trả về đúng một đoạn thường là toàn bộ nội dung.
 */
export function splitMessageHighlights(message: string): MessagePart[] {
  const parts: MessagePart[] = [];
  let cursor = 0;
  for (const range of findHighlightRanges(message)) {
    if (range.start < cursor) {
      // Trùng với đoạn nổi bật trước đó thì bỏ qua.
      continue;
    }
    if (range.start > cursor) {
      parts.push({ text: message.slice(cursor, range.start), highlight: false });
    }
    parts.push({ text: message.slice(range.start, range.end), highlight: true });
    cursor = range.end;
  }
  if (cursor < message.length) {
    parts.push({ text: message.slice(cursor), highlight: false });
  }
  return parts;
}

/** True nếu nội dung có ít nhất một phần quan trọng cần làm nổi bật. */
export function hasMessageHighlight(message: string): boolean {
  return findHighlightRanges(message).length > 0;
}
