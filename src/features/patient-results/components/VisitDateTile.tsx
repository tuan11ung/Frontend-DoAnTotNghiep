/** Ô ngày khám: ngày cỡ lớn, tháng/năm cỡ nhỏ. formattedDate dạng dd/mm/yyyy. */
export function VisitDateTile({ isoDate, formattedDate }: { isoDate: string; formattedDate: string }) {
  const parts = formattedDate.split('/');
  let content = <span className="text-sm font-semibold text-ink-muted">{formattedDate}</span>;
  if (parts.length === 3) {
    const [day, month, year] = parts;
    content = <>
      <span className="block text-3xl leading-none font-extrabold text-primary tabular-nums">{day}</span>
      <span className="mt-1.5 block text-sm leading-tight font-semibold whitespace-nowrap text-ink-muted tabular-nums">{month}/{year}</span>
    </>;
  }
  return <time dateTime={isoDate} aria-label={`Ngày khám ${formattedDate}`} className="grid w-20 shrink-0 content-center justify-items-center self-start rounded-xl bg-tint px-2 py-3 text-center sm:w-24 sm:self-stretch">{content}</time>;
}
