import type { VatHistoryEntry } from './index';

export type CheckRecordLabels = {
  address: string;
  checkedAt: string;
  company: string;
  consultationNumber: string;
  footnote: string;
  notReturned: string;
  requestDate: string;
  requester: string;
  source: string;
  title: string;
  vatNumber: string;
  verdict: string;
};

export type CheckRecordOptions = {
  /** Local, human-readable time of the check. The UTC time is always printed next to it. */
  checkedAt: string;
  labels: CheckRecordLabels;
  language: string;
  record: VatHistoryEntry;
  requestDate: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A file name an accountant can find back: number first, then the UTC day. */
export function getCheckRecordFileName(record: VatHistoryEntry) {
  const vatNumber = record.formattedVatNumber.replace(/[^0-9A-Z]/gi, '');

  return `VAT-${vatNumber}-${record.lookedUpAt.slice(0, 10)}.pdf`;
}

/**
 * One saved check as a printable page. Everything on it comes from the stored
 * record, so exporting an old check reproduces what VIES said back then.
 */
export function buildCheckRecordHtml({ checkedAt, labels, language, record, requestDate }: CheckRecordOptions) {
  const utcTime = `${record.lookedUpAt.slice(0, 19).replace('T', ' ')} UTC`;
  const rows: [string, string[]][] = [
    [labels.company, [record.companyName ?? labels.notReturned]],
    [labels.address, record.addressLines.length ? record.addressLines : [labels.notReturned]],
    [labels.checkedAt, [checkedAt, utcTime]],
    [labels.requestDate, [requestDate]],
  ];

  if (record.consultationNumber) {
    if (record.requesterVatNumber) {
      rows.push([labels.requester, [record.requesterVatNumber]]);
    }

    rows.push([labels.consultationNumber, [record.consultationNumber]]);
  }

  rows.push([labels.source, ['European Commission, VIES']]);

  const tableRows = rows
    .map(([label, lines]) => `<tr><th>${escapeHtml(label)}</th><td>${lines.map(escapeHtml).join('<br>')}</td></tr>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="${escapeHtml(language)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  @page { margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 56px 48px; color: #0F1A2E; font: 14px/1.5 -apple-system, "Helvetica Neue", Roboto, Arial, sans-serif; }
  header { border-top: 4px solid #1E3FBA; padding-top: 20px; }
  h1 { margin: 0 0 28px; font-size: 15px; font-weight: 600; color: #4C5870; }
  .head { display: table; width: 100%; margin-bottom: 28px; }
  .head > * { display: table-cell; vertical-align: middle; }
  .label { font-size: 12px; color: #4C5870; }
  .number { font: 700 28px/1.2 Menlo, "Roboto Mono", monospace; }
  .verdict { text-align: right; }
  .verdict span { display: inline-block; padding: 6px 14px; border: 2px solid; border-radius: 6px; font-weight: 700; font-size: 16px; }
  .valid { color: #1B7F4D; }
  .invalid { color: #BF3B3F; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 12px 0; border-top: 1px solid #C9CBC2; text-align: left; vertical-align: top; }
  th { width: 38%; padding-right: 16px; font-weight: 400; color: #4C5870; }
  td { font-weight: 600; overflow-wrap: anywhere; }
  footer { margin-top: 28px; font-size: 12px; color: #4C5870; }
</style>
</head>
<body>
<header>
<h1>${escapeHtml(labels.title)}</h1>
<div class="head">
<div><div class="label">${escapeHtml(labels.vatNumber)}</div><div class="number">${escapeHtml(record.formattedVatNumber)}</div></div>
<div class="verdict"><span class="${record.valid ? 'valid' : 'invalid'}">${escapeHtml(labels.verdict)}</span></div>
</div>
</header>
<table>${tableRows}</table>
<footer>${escapeHtml(labels.footnote)}</footer>
</body>
</html>`;
}
