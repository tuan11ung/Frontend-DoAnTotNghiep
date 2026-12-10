'use client';

import { useState } from 'react';
import { Modal } from '@/src/shared/components/Modal';
import { formatDisplayDateTime } from '@/src/shared/utils/date-format';
import type { TemporaryPatientCredentials } from '../api/reception-api';
import { receptionButton } from './reception-ui';

export function TemporaryCredentialsDialog({ patientCode, credentials, onClose }: {
  patientCode: string;
  credentials: TemporaryPatientCredentials;
  onClose: () => void;
}) {
  const [copyStatus, setCopyStatus] = useState('');
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(`Đã sao chép ${label}.`);
    } catch {
      setCopyStatus('Chưa sao chép được. Vui lòng chọn và sao chép thủ công.');
    }
  }

  return (
    <Modal open onClose={onClose} size="md" aria-label="Thông tin tài khoản tạm thời">
      <div className="space-y-4 overflow-y-auto p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Thông tin tài khoản tạm thời</h2>
        <p className="text-sm text-slate-700">Mã bệnh nhân {patientCode}. Bàn giao trực tiếp và hướng dẫn bệnh nhân đổi mật khẩu khi đăng nhập lần đầu.</p>
        <p className="text-sm text-slate-700">
          Dùng mật khẩu tạm đến {formatDisplayDateTime(credentials.expiresAt)} hoặc đến khi đổi mật khẩu thành công.
        </p>
        <dl className="grid gap-3 text-sm">
          {([
            ['Tên đăng nhập', credentials.username, 'tên đăng nhập'],
            ['Mật khẩu tạm', credentials.temporaryPassword, 'mật khẩu tạm'],
          ] as const).map(([label, value, copyLabel]) => (
            <div key={label} className="rounded-lg border border-slate-200 p-3">
              <dt className="font-semibold text-slate-700">{label}</dt>
              <dd className="flex flex-wrap items-center justify-between gap-2">
                <code className="select-all break-all text-slate-900">{value}</code>
                <button type="button" className="rounded px-2 py-1 font-semibold text-blue-700 hover:bg-blue-50"
                  onClick={() => void copy(value, copyLabel)}>
                  Sao chép {copyLabel}
                </button>
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-slate-600" role="status">{copyStatus || 'Hãy sao chép thông tin trước khi đóng.'}</p>
        <div className="flex justify-end">
          <button type="button" className={receptionButton} onClick={onClose}>Đóng</button>
        </div>
      </div>
    </Modal>
  );
}
