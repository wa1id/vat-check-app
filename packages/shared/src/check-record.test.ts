import { describe, expect, it } from 'vitest';

import { buildCheckRecordHtml, getCheckRecordFileName, type VatHistoryEntry } from './index';

const labels = {
  address: 'Address',
  checkedAt: 'Checked',
  company: 'Company',
  consultationNumber: 'Consultation number',
  footnote: 'Footnote',
  notReturned: 'Not returned',
  requestDate: 'Request date',
  requester: 'Checked by',
  source: 'Source',
  title: 'VAT number check',
  vatNumber: 'VAT number',
  verdict: 'Valid',
};

const record: VatHistoryEntry = {
  address: 'Barrow Street\nDublin 4',
  addressLines: ['Barrow Street', 'Dublin 4'],
  companyName: 'Smith & Sons <Ltd>',
  consultationNumber: 'WAPI0000001',
  consultationStatus: 'issued',
  countryCode: 'IE',
  countryName: 'Ireland',
  formattedVatNumber: 'IE6388047V',
  lookedUpAt: '2026-12-22T20:56:11.853Z',
  requestDate: '2026-12-22+01:00',
  requesterVatNumber: 'BE0123456749',
  valid: true,
  vatNumber: '6388047V',
};

const build = (overrides: Partial<VatHistoryEntry> = {}) =>
  buildCheckRecordHtml({
    checkedAt: '22 Dec 2026, 21:56',
    labels,
    language: 'en',
    record: { ...record, ...overrides },
    requestDate: '22 Dec 2026',
  });

describe('buildCheckRecordHtml', () => {
  it('prints the consultation number, the requester and both times', () => {
    const html = build();

    expect(html).toContain('WAPI0000001');
    expect(html).toContain('BE0123456749');
    expect(html).toContain('22 Dec 2026, 21:56<br>2026-12-22 20:56:11 UTC');
    expect(html).toContain('Barrow Street<br>Dublin 4');
  });

  it('escapes registry text', () => {
    const html = build();

    expect(html).toContain('Smith &amp; Sons &lt;Ltd&gt;');
    expect(html).not.toContain('<Ltd>');
  });

  it('leaves the proof rows out when there is no consultation number', () => {
    const html = build({ consultationNumber: null, consultationStatus: 'unavailable' });

    expect(html).not.toContain('Consultation number');
    expect(html).not.toContain('Checked by');
  });

  it('prints records saved before consultation numbers existed', () => {
    const { consultationNumber, consultationStatus, requesterVatNumber, ...legacy } = record;
    const html = buildCheckRecordHtml({
      checkedAt: 'x',
      labels,
      language: 'en',
      record: { ...legacy, addressLines: [], companyName: null },
      requestDate: 'y',
    });

    expect(html).toContain('Not returned');
    expect(html).not.toContain('undefined');
  });
});

describe('getCheckRecordFileName', () => {
  it('names the file after the number and the day', () => {
    expect(getCheckRecordFileName(record)).toBe('VAT-IE6388047V-2026-12-22.pdf');
  });

  it('drops characters that do not belong in a file name', () => {
    expect(getCheckRecordFileName({ ...record, formattedVatNumber: 'IE1+23*4A' })).toBe('VAT-IE1234A-2026-12-22.pdf');
  });
});
