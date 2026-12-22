import Constants from 'expo-constants';

import type { VatLookupApiResponse, VatLookupErrorCode, VatLookupRequest } from '@vat-check/shared';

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
  constructor(readonly code: VatLookupErrorCode, message: string) {
    super(message);
    this.name = 'VatApiError';
  }
}

// VIES member states go down and throttle constantly, so a single quiet retry
// turns most transient blips into a normal-looking lookup.
const AUTO_RETRY_CODES = new Set<VatLookupErrorCode>([
  'GLOBAL_MAX_CONCURRENT_REQ',
  'MS_MAX_CONCURRENT_REQ',
  'MS_UNAVAILABLE',
  'SERVICE_UNAVAILABLE',
]);

// TIMEOUT already burned the upstream 10s budget, so it is offered as a manual
// retry instead of silently doubling the wait.
const MANUAL_RETRY_CODES = new Set<VatLookupErrorCode>([
  ...AUTO_RETRY_CODES,
  'NETWORK_ERROR',
  'TIMEOUT',
  'UPSTREAM_ERROR',
]);

const AUTO_RETRY_DELAY_MS = 1000;

// Longer than the API's own VIES timeout, so this only fires when the
// connection itself has stalled and the platform would hang for a minute.
const REQUEST_TIMEOUT_MS = 25000;

/** Whether the lookup is worth offering a "try again" affordance for. */
export function isRetryableErrorCode(code: VatLookupErrorCode) {
  return MANUAL_RETRY_CODES.has(code);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getApiBaseUrl() {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  return configuredUrl ? trimTrailingSlash(configuredUrl) : inferLocalApiBaseUrl();
}

async function requestLookup(request: VatLookupRequest) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;

  try {
    response = await fetch(`${getApiBaseUrl()}/api/vat/lookup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
  } catch {
    // fetch only rejects when no response arrived at all, so this is the
    // user's connection rather than anything VIES did.
    throw controller.signal.aborted
      ? new VatApiError('TIMEOUT', 'The request timed out')
      : new VatApiError('NETWORK_ERROR', 'The API could not be reached');
  } finally {
    clearTimeout(timeout);
  }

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

export async function lookupVat(request: VatLookupRequest) {
  try {
    return await requestLookup(request);
  } catch (error) {
    if (!(error instanceof VatApiError) || !AUTO_RETRY_CODES.has(error.code)) {
      throw error;
    }

    await delay(AUTO_RETRY_DELAY_MS);

    return requestLookup(request);
  }
}
