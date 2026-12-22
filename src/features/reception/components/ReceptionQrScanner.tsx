'use client';

import { FormSelect } from '@/src/shared/components/FormSelect';

import { useEffect, useRef, useState } from 'react';
import type { IScannerControls } from '@zxing/browser';
import { ReceptionDialog } from './ReceptionDialog';
import { createAppointmentQrReader, isExpectedQrDecodeMiss } from '../utils/appointment-qr-reader';

function cameraError(error: unknown) {
  const name = error instanceof Error ? error.name : '';
  if (name === 'NotAllowedError') return 'Không được phép mở camera. Hãy cấp quyền camera trong trình duyệt hoặc nhập mã lịch hẹn.';
  if (name === 'NotFoundError') return 'Không tìm thấy camera. Hãy kết nối webcam hoặc nhập mã lịch hẹn.';
  if (name === 'NotReadableError') return 'Không thể mở camera. Camera có thể đang được ứng dụng khác sử dụng.';
  return 'Không thể khởi động camera. Vui lòng thử lại hoặc nhập mã lịch hẹn.';
}

export function ReceptionQrScanner({ onScan, onClose }: { onScan: (value: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);
  useEffect(() => { onScanRef.current = onScan; }, [onScan]);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [hint, setHint] = useState('');
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [cameraId, setCameraId] = useState('');

  useEffect(() => {
    let disposed = false;
    let detected = false;
    let failed = false;
    let stream: MediaStream | undefined;
    let controls: IScannerControls | undefined;
    let guidanceTimer: ReturnType<typeof setTimeout> | undefined;
    const video = videoRef.current;
    function stop() {
      clearTimeout(guidanceTimer);
      controls?.stop();
      stream?.getTracks().forEach(track => track.stop());
      if (video && stream && video.srcObject === stream) video.srcObject = null;
    }
    async function start() {
      try {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
          throw new Error('CameraUnavailable');
        }
        const reader = await createAppointmentQrReader();
        if (disposed) return;
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: {
          ...(cameraId ? { deviceId: { exact: cameraId } } : { facingMode: { ideal: 'environment' } }),
          width: { ideal: 1920 }, height: { ideal: 1080 },
        } });
        if (disposed || !video) { stop(); return; }
        // Enable continuous focus only when the selected camera advertises it.
        const track = stream.getVideoTracks()[0];
        try {
          const capabilities = track?.getCapabilities?.() as (MediaTrackCapabilities & { focusMode?: string[] }) | undefined;
          if (capabilities?.focusMode?.includes('continuous')) {
            const focus: MediaTrackConstraintSet & { focusMode: string } = { focusMode: 'continuous' };
            await track.applyConstraints({ advanced: [focus] });
          }
        } catch { /* Camera focus is an optional enhancement. */ }
        if (disposed) { stop(); return; }
        // Device labels are available after camera access; an enumeration failure must not stop scanning.
        void navigator.mediaDevices.enumerateDevices().then(devices => {
          if (!disposed) setCameras(devices.filter(device => device.kind === 'videoinput'));
        }).catch(() => {});
        controls = await reader.decodeFromStream(stream, video, (result, decodeError, scanner) => {
          if (disposed || detected) return;
          if (decodeError && !isExpectedQrDecodeMiss(decodeError)) {
            console.error('Bộ đọc QR đã dừng. Hãy thử lại camera, đổi camera hoặc chọn ảnh QR.', decodeError);
            failed = true;
            scanner.stop();
            stop();
            setReady(false);
            setError('Bộ đọc QR đã dừng. Hãy thử lại camera, đổi camera hoặc chọn ảnh QR.');
            return;
          }
          if (!result) return;
          const value = result.getText().trim();
          if (!value || value.length > 100) {
            setError('QR không phải mã lịch hẹn hợp lệ. Hãy đưa QR lịch hẹn của bệnh nhân vào khung.');
            return;
          }
          detected = true;
          scanner.stop();
          stop();
          onScanRef.current(value);
        });
        if (disposed || detected || failed) stop();
        else {
          setReady(true);
          guidanceTimer = setTimeout(() => {
            if (!disposed && !detected) setHint('Chưa đọc được QR. Hãy phóng to mã, giữ đủ 4 góc và viền trắng, đưa cách webcam khoảng 15–30 cm, tránh lóa màn hình. Bạn cũng có thể đóng camera và chọn ảnh QR.');
          }, 8000);
        }
      } catch (cause) {
        stop();
        console.error('[ReceptionQrScanner] Không thể khởi động webcam quét QR:', {
          error: cause,
          secureContext: window.isSecureContext,
          getUserMediaAvailable: Boolean(navigator.mediaDevices?.getUserMedia),
          selectedCamera: cameraId || 'auto',
        });
        if (!disposed) setError(!window.isSecureContext || !navigator.mediaDevices?.getUserMedia
          ? 'Camera cần HTTPS hoặc localhost và trình duyệt hỗ trợ truy cập webcam. Bạn vẫn có thể nhập mã lịch hẹn.'
          : cameraError(cause));
      }
    }
    void start();
    return () => { disposed = true; stop(); };
  }, [attempt, cameraId]);

  return <ReceptionDialog title="Quét QR lịch hẹn bằng camera" onClose={onClose}>
    <p className="mb-4 text-sm text-slate-600">Đưa QR lịch hẹn trên điện thoại hoặc phiếu giấy trước webcam. Sau khi đọc mã, hệ thống chỉ tra cứu lịch; lễ tân vẫn cần đối chiếu và xác nhận check-in.</p>
    {cameras.length > 1 && <label className="mb-3 block text-sm font-medium text-slate-700">Camera
      <FormSelect label="Camera" className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" value={cameraId}
        onChange={event => { setReady(false); setError(''); setHint(''); setCameraId(event.target.value); }}>
        <option value="">Tự động chọn camera</option>
        {cameras.map((camera, index) => <option key={camera.deviceId || index} value={camera.deviceId}>{camera.label || 'Camera ' + (index + 1)}</option>)}
      </FormSelect>
    </label>}
    <video key={attempt + ':' + cameraId} ref={videoRef} autoPlay playsInline muted aria-label="Hình ảnh webcam quét QR lịch hẹn" className="aspect-video w-full rounded-xl bg-slate-950 object-contain" />
    <p role="status" className="mt-3 text-sm text-slate-600">{ready ? 'Đang tìm QR lịch hẹn…' : error ? 'Camera chưa sẵn sàng.' : 'Đang khởi động camera…'}</p>
    {hint && !error && <p role="status" className="mt-2 text-sm text-amber-800">{hint}</p>}
    {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" className="rounded-lg border px-4 py-2 text-sm font-semibold text-primary" onClick={() => { setError(''); setHint(''); setReady(false); setAttempt(value => value + 1); }}>Thử lại camera</button>
      <button type="button" className="rounded-lg border px-4 py-2 text-sm font-semibold" onClick={onClose}>Đóng và nhập mã</button>
    </div>
  </ReceptionDialog>;
}
