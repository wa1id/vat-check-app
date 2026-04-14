import Constants from 'expo-constants';

import type { VatLookupApiErrorCode, VatLookupApiResponse, VatLookupRequest } from '@vat-check/shared';

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '');
}

function inferLocalApiBaseUrl() {
  const hostUri = Constants.expoConfig?.hostUri;

  if (!hostUri) {
    return 'http://localhost:3000';
  }

  const host = hostUri.split(':')[0];

  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return 'http://localhost:3000';
  }

  return `http://${host}:3000`;
}

export class VatApiError extends Error {
  constructor(readonly code: VatLookupApiErrorCode, message: string) {
    super(message);
    this.name = 'VatApiError';
  }
}

export function getApiBaseUrl() {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  return configuredUrl ? trimTrailingSlash(configuredUrl) : inferLocalApiBaseUrl();
}

export async function lookupVat(request: VatLookupRequest) {
  const response = await fetch(`${getApiBaseUrl()}/api/vat/lookup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  let payload: VatLookupApiResponse;

  try {
    payload = (await response.json()) as VatLookupApiResponse;
  } catch {
    throw new VatApiError('UPSTREAM_ERROR', 'Unexpected API response');
  }

  if (!payload.ok) {
    throw new VatApiError(payload.error.code, payload.error.message);
  }

  return payload.data;
}
