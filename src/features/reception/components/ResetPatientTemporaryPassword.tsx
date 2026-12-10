'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Modal } from '@/src/shared/components/Modal';
import { clinicalRequest } from '@/src/shared/lib/clinical-api';
import type { ReceptionPatient, TemporaryPatientCredentials } from '../api/reception-api';
import { receptionButton, receptionError, receptionField } from './reception-ui';
import { TemporaryCredentialsDialog } from './TemporaryCredentialsDialog';

export function ResetPatientTemporaryPassword({ patient }: { patient: ReceptionPatient }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [credentials, setCredentials] = useState<TemporaryPatientCredentials | null>(null);
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const { accountId } = await clinicalRequest<{ accountId?: number }>(
        'reception/patients/account-status', { patientId: patient.id },
      );
      if (!accountId) {
        setError('Hồ sơ chưa có tài khoản bệnh nhân đang hoạt động để cấp lại mật khẩu.');
        return;
      }
      const issued = await clinicalRequest<TemporaryPatientCredentials>(
        `accounts/${accountId}/reset-temporary-password`,
        { patientId: patient.id, nationalId: form.get('nationalId'), identityConfirmed: form.has('identityConfirmed') },
      );
      setOpen(false);
      setCredentials(issued);
    } catch (cause) {
      setError(receptionError(cause));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="flex justify-end">
      <button type="button" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        onClick={() => { setError(''); setOpen(true); }}>
        Cấp lại mật khẩu tạm
      </button>
      {open && (
        <Modal open onClose={() => setOpen(false)} dismissible={!busy} size="md" aria-label="Cấp lại mật khẩu tạm">
          <form onSubmit={submit} className="overflow-y-auto p-5 sm:p-6">
            <fieldset disabled={busy} className="space-y-4">
              <h2 className="text-lg font-bold">Cấp lại mật khẩu tạm</h2>
              <p className="text-sm text-slate-700">{patient.fullName} · {patient.patientCode}</p>
              <p className="text-sm text-slate-700">Phiên đăng nhập hiện tại của bệnh nhân sẽ hết hiệu lực.</p>
              <label className="block text-sm font-semibold">
                Số CCCD
                <input className={receptionField} name="nationalId" required pattern="[0-9]{12}" maxLength={12}
                  inputMode="numeric" autoComplete="off" />
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input name="identityConfirmed" required type="checkbox" />
                Tôi đã đối chiếu CCCD gốc của bệnh nhân.
              </label>
              {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
              <div className="flex justify-end gap-3">
                <button type="button" className="px-3 text-sm font-semibold" onClick={() => setOpen(false)}>Hủy</button>
                <button type="submit" className={receptionButton}>{busy ? 'Đang cấp lại…' : 'Xác nhận cấp lại'}</button>
              </div>
            </fieldset>
          </form>
        </Modal>
      )}
      {credentials && <TemporaryCredentialsDialog patientCode={patient.patientCode}
        credentials={credentials} onClose={() => setCredentials(null)} />}
    </div>
  );
}
