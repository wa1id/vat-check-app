import {
  getCountryName,
  normalizeVatLookupInput,
  splitAddressLines,
  type VatLookupApiErrorCode,
  type VatLookupRequest,
  type VatLookupResult
} from '@vat-check/shared';
import { XMLParser } from 'fast-xml-parser';

const VIES_URL = 'https://ec.europa.eu/taxation_customs/vies/services/checkVatService';
const REQUEST_TIMEOUT_MS = 10000;

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  removeNSPrefix: true,
  trimValues: true
});

const errorMessages: Record<VatLookupApiErrorCode, string> = {
  BAD_REQUEST: 'Enter a valid EU VAT number.',
  INVALID_INPUT: 'The VAT number format was rejected by VIES.',
  GLOBAL_MAX_CONCURRENT_REQ: 'VIES is handling too many requests right now. Try again shortly.',
  MS_MAX_CONCURRENT_REQ: 'The requested member state is busy. Try again shortly.',
  SERVICE_UNAVAILABLE: 'The VIES service is temporarily unavailable.',
  MS_UNAVAILABLE: 'The requested member state service is currently unavailable.',
  TIMEOUT: 'The VIES service took too long to respond.',
  UPSTREAM_ERROR: 'Unexpected response from the VIES service.'
};

const errorStatuses: Record<VatLookupApiErrorCode, number> = {
  BAD_REQUEST: 400,
  INVALID_INPUT: 400,
  GLOBAL_MAX_CONCURRENT_REQ: 503,
  MS_MAX_CONCURRENT_REQ: 503,
  SERVICE_UNAVAILABLE: 503,
  MS_UNAVAILABLE: 503,
  TIMEOUT: 504,
  UPSTREAM_ERROR: 502
};

type FetchImplementation = typeof fetch;

type SoapBody = {
  Envelope?: {
    Body?: {
      Fault?: {
        faultstring?: string;
      };
      checkVatResponse?: {
        countryCode?: string;
        vatNumber?: string;
        requestDate?: string;
        valid?: string | boolean;
        name?: string;
        address?: string;
      };
    };
  };
};

export class VatLookupError extends Error {
  constructor(
    readonly code: VatLookupApiErrorCode,
    readonly status: number,
    message = errorMessages[code]
  ) {
    super(message);
    this.name = 'VatLookupError';
  }
}

function createLookupError(code: VatLookupApiErrorCode, message?: string) {
  return new VatLookupError(code, errorStatuses[code], message ?? errorMessages[code]);
}

function buildSoapEnvelope(countryCode: string, vatNumber: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="urn:ec.europa.eu:taxud:vies:services:checkVat:types">
  <soapenv:Body>
    <tns:checkVat>
      <tns:countryCode>${countryCode}</tns:countryCode>
      <tns:vatNumber>${vatNumber}</tns:vatNumber>
    </tns:checkVat>
  </soapenv:Body>
</soapenv:Envelope>`;
}

function sanitizeViesText(value: unknown) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed || trimmed === '-' || trimmed === '--' || trimmed === '---') {
    return null;
  }

  return trimmed;
}

function normalizeFaultCode(value: string): VatLookupApiErrorCode {
  const code = value.trim() as VatLookupApiErrorCode;

  return code in errorStatuses ? code : 'UPSTREAM_ERROR';
}

function parseLookupResponse(xml: string, fallbackCountryCode: string, fallbackVatNumber: string) {
  const parsed = parser.parse(xml) as SoapBody;
  const body = parsed.Envelope?.Body;

  if (!body) {
    throw createLookupError('UPSTREAM_ERROR');
  }

  if (body.Fault?.faultstring) {
    throw createLookupError(normalizeFaultCode(body.Fault.faultstring));
  }

  const response = body.checkVatResponse;

  if (!response?.requestDate) {
    throw createLookupError('UPSTREAM_ERROR');
  }

  const countryCode = sanitizeViesText(response.countryCode)?.toUpperCase() ?? fallbackCountryCode;
  const vatNumber = sanitizeViesText(response.vatNumber)?.toUpperCase() ?? fallbackVatNumber;
  const address = sanitizeViesText(response.address);

  return {
    countryCode,
    countryName: getCountryName(countryCode),
    vatNumber,
    formattedVatNumber: `${countryCode}${vatNumber}`,
    requestDate: response.requestDate,
    valid: response.valid === true || response.valid === 'true',
    companyName: sanitizeViesText(response.name),
    address,
    addressLines: splitAddressLines(address)
  } satisfies VatLookupResult;
}

export async function lookupVat(
  input: VatLookupRequest,
  fetchImplementation: FetchImplementation = fetch
) {
  const normalized = normalizeVatLookupInput(input);

  if (!normalized) {
    throw createLookupError('BAD_REQUEST');
  }

  let response: Response;

  try {
    response = await fetchImplementation(VIES_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: ''
      },
      body: buildSoapEnvelope(normalized.countryCode, normalized.vatNumber),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: 'no-store'
    });
  } catch (error) {
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      throw createLookupError('TIMEOUT');
    }

    throw createLookupError('UPSTREAM_ERROR');
  }

  const xml = await response.text();

  return parseLookupResponse(xml, normalized.countryCode, normalized.vatNumber);
}
