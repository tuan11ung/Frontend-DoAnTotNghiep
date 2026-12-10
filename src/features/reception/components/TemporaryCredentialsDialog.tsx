'use client';

import { formatDisplayDateTime } from '@/src/shared/utils/date-format';
import type { TemporaryPatientCredentials } from '../api/reception-api';
import { receptionButton } from './reception-ui';
import { ReceptionDialog } from './ReceptionDialog';

export function TemporaryCredentialsDialog({ credentials, onClose }: {
  patientCode: string;
  credentials: TemporaryPatientCredentials;
  onClose: () => void;
}) {
  return (
    <ReceptionDialog compact title="Thông tin tài khoản tạm thời" onClose={onClose}>
      <div className="space-y-5">
        <dl className="space-y-3 text-sm leading-5">
          <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-3">
            <dt className="mc-body font-normal text-slate-600">Tên đăng nhập</dt>
            <dd className="mc-body min-w-0 select-all break-all font-medium text-slate-800">{credentials.username}</dd>
          </div>
          <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-3">
            <dt className="mc-body font-normal text-slate-600">Mật khẩu tạm</dt>
            <dd className="mc-body min-w-0 select-all break-all font-medium text-slate-800">{credentials.temporaryPassword}</dd>
          </div>
        </dl>
        <div className="space-y-2">
          <p className="mc-body font-medium text-slate-800">
            Dùng mật khẩu tạm đến {formatDisplayDateTime(credentials.expiresAt)} hoặc khi đổi mật khẩu thành công.
          </p>
          <p className="mc-body font-semibold text-rose-700" role="note">
            Khi đóng cửa sổ này, bạn sẽ không thể mở lại để xem tên đăng nhập và mật khẩu tạm.
          </p>
        </div>
        <div className="flex justify-end">
          <button type="button" className={receptionButton} onClick={onClose}>Đóng</button>
        </div>
      </div>
    </ReceptionDialog>
  );
}
