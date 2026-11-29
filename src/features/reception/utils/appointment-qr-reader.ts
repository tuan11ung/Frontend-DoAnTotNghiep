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

export function isExpectedQrDecodeMiss(error: unknown) {
  const name = error && typeof error === 'object' && 'name' in error ? error.name : '';
  return name === 'NotFoundException' || name === 'ChecksumException' || name === 'FormatException';
}
