export type EuCountry = {
  code: string;
  name: string;
};

export type VatLookupRequest = {
  countryCode?: string;
  vatNumber: string;
};

export type VatLookupResult = {
  countryCode: string;
  countryName: string;
  vatNumber: string;
  formattedVatNumber: string;
  requestDate: string;
  valid: boolean;
  companyName: string | null;
  address: string | null;
  addressLines: string[];
};

export type VatHistoryEntry = VatLookupResult & {
  lookedUpAt: string;
};

export type VatLookupApiErrorCode =
  | 'BAD_REQUEST'
  | 'INVALID_INPUT'
  | 'GLOBAL_MAX_CONCURRENT_REQ'
  | 'MS_MAX_CONCURRENT_REQ'
  | 'SERVICE_UNAVAILABLE'
  | 'MS_UNAVAILABLE'
  | 'TIMEOUT'
  | 'UPSTREAM_ERROR';

export type VatLookupApiResponse =
  | {
      ok: true;
      data: VatLookupResult;
    }
  | {
      ok: false;
      error: {
        code: VatLookupApiErrorCode;
        message: string;
      };
    };

export const EU_COUNTRIES: EuCountry[] = [
  { code: 'AT', name: 'Austria' },
  { code: 'BE', name: 'Belgium' },
  { code: 'BG', name: 'Bulgaria' },
  { code: 'CY', name: 'Cyprus' },
  { code: 'CZ', name: 'Czechia' },
  { code: 'DE', name: 'Germany' },
  { code: 'DK', name: 'Denmark' },
  { code: 'EE', name: 'Estonia' },
  { code: 'EL', name: 'Greece' },
  { code: 'ES', name: 'Spain' },
  { code: 'FI', name: 'Finland' },
  { code: 'FR', name: 'France' },
  { code: 'HR', name: 'Croatia' },
  { code: 'HU', name: 'Hungary' },
  { code: 'IE', name: 'Ireland' },
  { code: 'IT', name: 'Italy' },
  { code: 'LT', name: 'Lithuania' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'LV', name: 'Latvia' },
  { code: 'MT', name: 'Malta' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'PL', name: 'Poland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'RO', name: 'Romania' },
  { code: 'SE', name: 'Sweden' },
  { code: 'SI', name: 'Slovenia' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'XI', name: 'Northern Ireland' }
];

const euCountryCodeSet = new Set(EU_COUNTRIES.map((country) => country.code));
const VAT_NUMBER_PATTERN = /^[0-9A-Za-z+*.]{2,12}$/;

export function isEuCountryCode(value: string) {
  return euCountryCodeSet.has(value.toUpperCase());
}

export function getCountryName(countryCode: string) {
  const country = EU_COUNTRIES.find((entry) => entry.code === countryCode.toUpperCase());

  return country?.name ?? countryCode.toUpperCase();
}

export function formatVatNumber(countryCode: string, vatNumber: string) {
  return `${countryCode.toUpperCase()}${vatNumber.toUpperCase()}`;
}

export function splitAddressLines(address: string | null) {
  if (!address) {
    return [];
  }

  return address
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function normalizeVatLookupInput(input: VatLookupRequest) {
  const rawVatNumber =
    typeof input.vatNumber === 'string' ? input.vatNumber.trim().toUpperCase().replace(/\s+/g, '') : '';
  let countryCode = typeof input.countryCode === 'string' ? input.countryCode.trim().toUpperCase() : '';
  let vatNumber = rawVatNumber;

  if (!countryCode && rawVatNumber.length >= 4) {
    countryCode = rawVatNumber.slice(0, 2);
    vatNumber = rawVatNumber.slice(2);
  }

  if (countryCode && vatNumber.startsWith(countryCode)) {
    vatNumber = vatNumber.slice(2);
  }

  vatNumber = vatNumber.replace(/[\s-]/g, '');

  if (!/^[A-Z]{2}$/.test(countryCode) || !isEuCountryCode(countryCode)) {
    return null;
  }

  if (!VAT_NUMBER_PATTERN.test(vatNumber)) {
    return null;
  }

  return {
    countryCode,
    countryName: getCountryName(countryCode),
    vatNumber,
    formattedVatNumber: formatVatNumber(countryCode, vatNumber)
  };
}

export function createHistoryEntry(result: VatLookupResult): VatHistoryEntry {
  return {
    ...result,
    lookedUpAt: new Date().toISOString()
  };
}
