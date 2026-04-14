import type { NextRequest } from 'next/server';

import type { VatLookupApiResponse, VatLookupRequest } from '@vat-check/shared';

import { VatLookupError, lookupVat } from '@/lib/vies';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function json(response: VatLookupApiResponse, init?: ResponseInit) {
  return Response.json(response, {
    ...init,
    headers: {
      ...corsHeaders,
      ...(init?.headers ?? {})
    }
  });
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = (await request.json()) as unknown;
  } catch {
    return json(
      {
        ok: false,
        error: {
          code: 'BAD_REQUEST',
          message: 'Send a JSON body with a VAT number.'
        }
      },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object' || typeof (body as { vatNumber?: unknown }).vatNumber !== 'string') {
    return json(
      {
        ok: false,
        error: {
          code: 'BAD_REQUEST',
          message: 'Send a JSON body with a VAT number.'
        }
      },
      { status: 400 }
    );
  }

  try {
    const result = await lookupVat(body as VatLookupRequest);

    return json({ ok: true, data: result }, { status: 200 });
  } catch (error) {
    if (error instanceof VatLookupError) {
      return json(
        {
          ok: false,
          error: {
            code: error.code,
            message: error.message
          }
        },
        { status: error.status }
      );
    }

    return json(
      {
        ok: false,
        error: {
          code: 'UPSTREAM_ERROR',
          message: 'Unexpected error while validating the VAT number.'
        }
      },
      { status: 502 }
    );
  }
}
