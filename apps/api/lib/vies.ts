import {
  getCountryName,
  normalizeVatLookupInput,
  splitAddressLines,
  type ConsultationStatus,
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

type CheckVatResponse = {
  countryCode?: string;
  vatNumber?: string;
  requestDate?: string;
  valid?: string | boolean;
  name?: string;
  address?: string;
};

/** Same check, but made in the name of a requester, which earns a consultation number. */
type CheckVatApproxResponse = Omit<CheckVatResponse, 'name' | 'address'> & {
  traderName?: string;
  traderAddress?: string;
  traderStreet?: string;
  traderPostcode?: string;
  traderCity?: string;
  requestIdentifier?: string;
};

type SoapBody = {
  Envelope?: {
    Body?: {
      Fault?: {
        faultstring?: string;
      };
      checkVatResponse?: CheckVatResponse;
      checkVatApproxResponse?: CheckVatApproxResponse;
    };
  };
};

type NormalizedVat = NonNullable<ReturnType<typeof normalizeVatLookupInput>>;

const INVALID_REQUESTER_FAULT = 'INVALID_REQUESTER_INFO';

// A consultation number needs the requester's member state online as well as
// the target's, so these can fail a check that would work without a requester.
const REQUESTER_OUTAGE_CODES = new Set<VatLookupApiErrorCode>(['MS_MAX_CONCURRENT_REQ', 'MS_UNAVAILABLE']);

export class VatLookupError extends Error {
  constructor(
    readonly code: VatLookupApiErrorCode,
    readonly status: number,
    message = errorMessages[code],
    /** The raw VIES fault, for the ones that never reach the client as a code. */
    readonly fault?: string
  ) {
    super(message);
    this.name = 'VatLookupError';
  }
}

function createLookupError(code: VatLookupApiErrorCode, fault?: string) {
  return new VatLookupError(code, errorStatuses[code], errorMessages[code], fault);
}

function buildSoapEnvelope(target: NormalizedVat, requester: NormalizedVat | null) {
  const operation = requester ? 'checkVatApprox' : 'checkVat';
  const requesterFields = requester
    ? `
      <tns:requesterCountryCode>${requester.countryCode}</tns:requesterCountryCode>
      <tns:requesterVatNumber>${requester.vatNumber}</tns:requesterVatNumber>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="urn:ec.europa.eu:taxud:vies:services:checkVat:types">
  <soapenv:Body>
    <tns:${operation}>
      <tns:countryCode>${target.countryCode}</tns:countryCode>
      <tns:vatNumber>${target.vatNumber}</tns:vatNumber>${requesterFields}
    </tns:${operation}>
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

function readTraderAddress(response: CheckVatApproxResponse) {
  const address = sanitizeViesText(response.traderAddress);

  if (address) {
    return address;
  }

  // Some member states answer with separate fields instead of one block.
  const cityLine = [response.traderPostcode, response.traderCity].map(sanitizeViesText).filter(Boolean).join(' ');

  return [sanitizeViesText(response.traderStreet), cityLine].filter(Boolean).join('\n') || null;
}

function parseLookupResponse(xml: string, target: NormalizedVat, requester: NormalizedVat | null): VatLookupResult {
  const parsed = parser.parse(xml) as SoapBody;
  const body = parsed.Envelope?.Body;

  if (!body) {
    throw createLookupError('UPSTREAM_ERROR');
  }

  if (body.Fault?.faultstring) {
    throw createLookupError(normalizeFaultCode(body.Fault.faultstring), body.Fault.faultstring.trim());
  }

  const approx = body.checkVatApproxResponse;
  const response = requester ? approx : body.checkVatResponse;

  if (!response?.requestDate) {
    throw createLookupError('UPSTREAM_ERROR');
  }

  const countryCode = sanitizeViesText(response.countryCode)?.toUpperCase() ?? target.countryCode;
  const vatNumber = sanitizeViesText(response.vatNumber)?.toUpperCase() ?? target.vatNumber;
  const companyName = sanitizeViesText(requester ? approx?.traderName : body.checkVatResponse?.name);
  const address = requester && approx ? readTraderAddress(approx) : sanitizeViesText(body.checkVatResponse?.address);
  const consultationNumber = sanitizeViesText(approx?.requestIdentifier);

  return {
    countryCode,
    countryName: getCountryName(countryCode),
    vatNumber,
    formattedVatNumber: `${countryCode}${vatNumber}`,
    requestDate: response.requestDate,
    valid: response.valid === true || response.valid === 'true',
    companyName,
    address,
    addressLines: splitAddressLines(address),
    ...(requester
      ? {
          consultationNumber,
          consultationStatus: consultationNumber ? 'issued' : 'unavailable',
          requesterVatNumber: requester.formattedVatNumber
        }
      : {})
  };
}

async function requestVies(
  target: NormalizedVat,
  requester: NormalizedVat | null,
  fetchImplementation: FetchImplementation
) {
  let response: Response;

  try {
    response = await fetchImplementation(VIES_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: ''
      },
      body: buildSoapEnvelope(target, requester),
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

  return parseLookupResponse(xml, target, requester);
}

export async function lookupVat(
  input: VatLookupRequest,
  fetchImplementation: FetchImplementation = fetch
): Promise<VatLookupResult> {
  const target = normalizeVatLookupInput(input);

  if (!target) {
    throw createLookupError('BAD_REQUEST');
  }

  const rawRequester = typeof input.requesterVatNumber === 'string' ? input.requesterVatNumber.trim() : '';

  if (!rawRequester) {
    return requestVies(target, null, fetchImplementation);
  }

  const requester = normalizeVatLookupInput({ vatNumber: rawRequester });
  let failure: ConsultationStatus = 'requester_invalid';

  if (requester) {
    try {
      return await requestVies(target, requester, fetchImplementation);
    } catch (error) {
      if (!(error instanceof VatLookupError)) {
        throw error;
      }

      if (REQUESTER_OUTAGE_CODES.has(error.code)) {
        failure = 'unavailable';
      } else if (error.fault !== INVALID_REQUESTER_FAULT) {
        throw error;
      }
    }
  }

  // Asking for proof must never cost someone the answer itself.
  return {
    ...(await requestVies(target, null, fetchImplementation)),
    consultationNumber: null,
    consultationStatus: failure,
    requesterVatNumber: requester?.formattedVatNumber ?? null
  };
}
