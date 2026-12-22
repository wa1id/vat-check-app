import { describe, expect, it } from 'vitest';

import { extractVatCandidate } from './index';

describe('extractVatCandidate', () => {
  it('reads a bare VAT number', () => {
    expect(extractVatCandidate('NL123456789B01')?.formattedVatNumber).toBe('NL123456789B01');
  });

  it('reads a labelled VAT number', () => {
    expect(extractVatCandidate('VAT: NL123456789B01')?.formattedVatNumber).toBe('NL123456789B01');
  });

  it('reads a spaced and punctuated number', () => {
    expect(extractVatCandidate('BTW nr. NL 1234.56789.B01')?.formattedVatNumber).toBe('NL123456789B01');
  });

  it('reads lowercase input', () => {
    expect(extractVatCandidate('ie6388047v')?.formattedVatNumber).toBe('IE6388047V');
  });

  it('maps the ISO code GR onto the VIES code EL', () => {
    expect(extractVatCandidate('GR123456789')?.formattedVatNumber).toBe('EL123456789');
  });

  it('finds the number inside an invoice line', () => {
    expect(
      extractVatCandidate('Acme BV, Hoofdstraat 1, Amsterdam — VAT NL123456789B01 — invoice 2026-001')
        ?.formattedVatNumber,
    ).toBe('NL123456789B01');
  });

  it('skips a leading word that starts with a country code', () => {
    expect(extractVatCandidate('AT the top: NL123456789B01')?.formattedVatNumber).toBe('NL123456789B01');
  });

  it('does not absorb a trailing word into a short number', () => {
    expect(extractVatCandidate('IE6388047V invoice')?.formattedVatNumber).toBe('IE6388047V');
  });

  it('does not absorb a trailing word into a full-length number', () => {
    expect(extractVatCandidate('NL123456789B01 invoice')?.formattedVatNumber).toBe('NL123456789B01');
  });

  it('ignores text with no VAT number', () => {
    expect(extractVatCandidate('Hello, can you send the invoice tomorrow?')).toBeNull();
  });

  it('ignores a URL', () => {
    expect(extractVatCandidate('https://example.com/pricing')).toBeNull();
  });

  it('ignores a phone number', () => {
    expect(extractVatCandidate('+31 6 12345678')).toBeNull();
  });

  it('ignores prose that is shaped like a number', () => {
    expect(extractVatCandidate('DE 12 units shipped')).toBeNull();
  });
});
