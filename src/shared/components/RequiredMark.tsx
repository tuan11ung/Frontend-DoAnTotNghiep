/** Pair with native required/aria-required on the associated control. */
export function RequiredMark() {
  return <><span aria-hidden="true" className="text-rose-600"> *</span><span className="sr-only"> (bắt buộc)</span></>;
}
