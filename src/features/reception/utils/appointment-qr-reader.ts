/** One decoder configuration for webcam frames and uploaded appointment QR images. */
export async function createAppointmentQrReader() {
  const [{ BrowserQRCodeReader }, { DecodeHintType }] = await Promise.all([
    import('@zxing/browser'), import('@zxing/library'),
  ]);
  return new BrowserQRCodeReader(new Map([[DecodeHintType.TRY_HARDER, true]]), {
    delayBetweenScanAttempts: 150,
    delayBetweenScanSuccess: 350,
    tryPlayVideoTimeout: 10000,
  });
}

// Khung hình chưa có QR đọc được thì ZXing ném một trong ba lỗi này; camera vẫn phải quét tiếp.
// Dùng getKind() (chuỗi cố định của thư viện), không dùng error.name: bản build production
// đổi tên class nên error.name không còn là 'NotFoundException'.
export function isExpectedQrDecodeMiss(error: unknown) {
  if (!error || typeof error !== 'object') {
    return false;
  }
  if (!('getKind' in error) || typeof error.getKind !== 'function') {
    return false;
  }
  const kind = error.getKind();
  return kind === 'NotFoundException' || kind === 'ChecksumException' || kind === 'FormatException';
}
